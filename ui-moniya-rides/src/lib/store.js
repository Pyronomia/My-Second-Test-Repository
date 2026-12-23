import { createSeedState } from "../data/seed";
import {
  DEMO_INVITE_CODE,
  MAX_RIDERS,
  formatDateShort,
  formatTime12h,
  getRideSeatsTaken,
  isUIEmail,
  isValidNigerianPhone,
  normalizeNigerianPhone,
} from "./config";
import { showBrowserNotification } from "./notifications";

const STORAGE_KEY = "uiride_moniya_state_v1";

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();
export const IS_SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rides) || !Array.isArray(parsed.users)) {
      throw new Error("Invalid saved state");
    }
    return parsed;
  } catch {
    const seed = createSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetLocalState() {
  const seed = createSeedState();
  saveLocalState(seed);
  return seed;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Pure state transitions for Local Demo Mode.
 * Mirrors the exact constraints & privacy triggers defined in supabase/schema.sql.
 */
export function registerUserLocal(state, payload) {
  const fullName = payload.fullName.trim();
  const studentEmail = payload.studentEmail.trim().toLowerCase();
  const phoneWhatsapp = normalizeNigerianPhone(payload.phoneWhatsapp);
  const inviteCode = String(payload.inviteCode || "").trim().toUpperCase();
  const useInviteFallback = Boolean(payload.useInviteFallback);

  if (fullName.length < 2) {
    return { error: "Please enter your full name." };
  }
  if (!useInviteFallback && !isUIEmail(studentEmail)) {
    return {
      error: "Use your UI email (e.g. name@stu.ui.edu.ng) or switch to Invite Code verification.",
    };
  }
  if (useInviteFallback && !studentEmail.includes("@")) {
    return { error: "Please enter a valid email address." };
  }
  if (useInviteFallback && inviteCode !== DEMO_INVITE_CODE) {
    return { error: `Invalid UI campus invite code. (Demo code: ${DEMO_INVITE_CODE})` };
  }
  if (!isValidNigerianPhone(phoneWhatsapp)) {
    return { error: "Enter a valid Nigerian WhatsApp number (e.g. 0803 123 4567)." };
  }

  const existing = state.users.find((u) => u.studentEmail.toLowerCase() === studentEmail);
  if (existing) {
    return {
      state: { ...state, currentUserId: existing.id },
      user: existing,
      notice: `Welcome back, ${existing.fullName.split(" ")[0]}!`,
    };
  }

  const newUser = {
    id: makeId("u"),
    fullName,
    studentEmail,
    phoneWhatsapp: `0${phoneWhatsapp.slice(3)}`,
    hallOfResidence: payload.hallOfResidence || "",
    department: payload.department?.trim() || "",
    verified: !useInviteFallback || inviteCode === DEMO_INVITE_CODE,
  };

  const welcomeNotification = {
    id: makeId("n"),
    userId: newUser.id,
    rideId: null,
    type: "day_match",
    title: "Welcome to UIRide!",
    body: "Set a Day Alert to get notified whenever a fellow UI student posts a Bolt trip to Moniya.",
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      users: [newUser, ...state.users],
      notifications: [welcomeNotification, ...state.notifications],
      currentUserId: newUser.id,
    },
    user: newUser,
    notice: "Account ready! You can now post or join Moniya rides.",
  };
}

export function loginUserLocal(state, email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const user = state.users.find((u) => u.studentEmail.toLowerCase() === cleanEmail);
  if (!user) {
    return { error: "No UIRide account found with that email. Try signing up instead." };
  }
  return {
    state: { ...state, currentUserId: user.id },
    user,
    notice: `Signed in as ${user.fullName.split(" ")[0]}.`,
  };
}

export function createRideLocal(state, payload, currentUser) {
  if (!currentUser) return { error: "Please sign in first." };
  if (!payload.departureDate) return { error: "Pick a departure date." };
  if (!payload.departureTime) return { error: "Pick a departure time." };
  if (!payload.pickupSpot) return { error: "Choose a campus pickup spot." };

  const extraTaken = Math.min(2, Math.max(0, Number(payload.extraTaken) || 0));
  const estimatedFare = Math.max(0, Number(payload.estimatedFare) || 6000);

  const newRide = {
    id: makeId("r"),
    creatorId: currentUser.id,
    departureDate: payload.departureDate,
    departureTime: payload.departureTime,
    pickupSpot: payload.pickupSpot,
    trainTarget: payload.trainTarget || "Flexible / Heading to Moniya",
    estimatedFare,
    maxRiders: MAX_RIDERS,
    extraTaken,
    status: 1 + extraTaken >= MAX_RIDERS ? "full" : "open",
    femaleOnly: Boolean(payload.femaleOnly),
    hasLuggageSpace: Boolean(payload.hasLuggageSpace),
    notes: String(payload.notes || "").trim(),
    members: [currentUser.id],
    createdAt: new Date().toISOString(),
  };

  // Notify users subscribed to this date (mirroring handle_new_ride trigger)
  const matchingAlerts = state.dayAlerts.filter(
    (da) =>
      da.alertDate === newRide.departureDate &&
      da.userId !== currentUser.id &&
      (da.pickupSpot === "Any" || da.pickupSpot === newRide.pickupSpot)
  );

  const dateLabel = formatDateShort(newRide.departureDate);
  const timeLabel = formatTime12h(newRide.departureTime);

  const alertNotifs = matchingAlerts.map((da) => ({
    id: makeId("n"),
    userId: da.userId,
    rideId: newRide.id,
    type: "day_match",
    title: `New Moniya ride on ${dateLabel}`,
    body: `${currentUser.fullName.split(" ")[0]} leaves from ${newRide.pickupSpot} at ${timeLabel}.`,
    isRead: false,
    createdAt: new Date().toISOString(),
  }));

  // Also add a subtle confirmation notification for the poster if they have alerts on that day
  const totalNotifs = [...alertNotifs, ...state.notifications];

  if (alertNotifs.length > 0) {
    showBrowserNotification(
      `New Moniya ride on ${dateLabel}`,
      `${newRide.pickupSpot} at ${timeLabel} (${1 + extraTaken}/${MAX_RIDERS} seats)`
    );
  }

  return {
    ride: newRide,
    matchedCount: matchingAlerts.length,
    state: {
      ...state,
      rides: [newRide, ...state.rides],
      notifications: totalNotifs,
    },
  };
}

export function joinRideLocal(state, rideId, currentUser) {
  if (!currentUser) return { error: "Please sign in to join a ride." };

  const ride = state.rides.find((r) => r.id === rideId);
  if (!ride) return { error: "Ride not found." };
  if (ride.status === "cancelled") return { error: "This ride has been cancelled." };
  if (ride.members.includes(currentUser.id)) {
    return { error: "You are already in this ride." };
  }

  const occupied = getRideSeatsTaken(ride);
  if (occupied >= ride.maxRiders) {
    return { error: "Sorry, this ride is already full (4/4)." };
  }

  const updatedMembers = [...ride.members, currentUser.id];
  const newOccupied = updatedMembers.length + (ride.extraTaken || 0);
  const becomesFull = newOccupied >= ride.maxRiders;

  const updatedRides = state.rides.map((r) =>
    r.id === rideId
      ? { ...r, members: updatedMembers, status: becomesFull ? "full" : "open" }
      : r
  );

  const newNotifs = [];
  const firstName = currentUser.fullName.split(" ")[0];
  const dateLabel = formatDateShort(ride.departureDate);

  // Notify creator & existing members
  ride.members.forEach((memberId) => {
    if (memberId === currentUser.id) return;
    newNotifs.push({
      id: makeId("n"),
      userId: memberId,
      rideId,
      type: becomesFull ? "ride_full" : "member_joined",
      title: becomesFull
        ? `Ride is now full (4/4)!`
        : `${firstName} joined your Moniya ride`,
      body: `${newOccupied}/${ride.maxRiders} seats filled for ${dateLabel} from ${ride.pickupSpot}.`,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  });

  if (becomesFull) {
    showBrowserNotification(
      "Moniya ride is now full (4/4)!",
      `${dateLabel} from ${ride.pickupSpot} — open UIRide to coordinate on WhatsApp.`
    );
  }

  return {
    becomesFull,
    state: {
      ...state,
      rides: updatedRides,
      notifications: [...newNotifs, ...state.notifications],
    },
  };
}

export function leaveRideLocal(state, rideId, currentUser) {
  if (!currentUser) return { error: "Please sign in first." };

  const ride = state.rides.find((r) => r.id === rideId);
  if (!ride) return { error: "Ride not found." };
  if (ride.creatorId === currentUser.id) {
    return { error: "As the creator, cancel the ride instead of leaving it." };
  }
  if (!ride.members.includes(currentUser.id)) {
    return { error: "You are not a member of this ride." };
  }

  const updatedMembers = ride.members.filter((id) => id !== currentUser.id);
  const newOccupied = updatedMembers.length + (ride.extraTaken || 0);
  const newStatus =
    ride.status === "full" && newOccupied < ride.maxRiders ? "open" : ride.status;

  const updatedRides = state.rides.map((r) =>
    r.id === rideId ? { ...r, members: updatedMembers, status: newStatus } : r
  );

  const notif = {
    id: makeId("n"),
    userId: ride.creatorId,
    rideId,
    type: "member_left",
    title: `${currentUser.fullName.split(" ")[0]} left your ride`,
    body: `A seat opened up (${newOccupied}/${ride.maxRiders}) for ${formatDateShort(
      ride.departureDate
    )} from ${ride.pickupSpot}.`,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      rides: updatedRides,
      notifications: [notif, ...state.notifications],
    },
  };
}

export function setRideCancelledLocal(state, rideId, currentUser, cancelled = true) {
  const ride = state.rides.find((r) => r.id === rideId);
  if (!ride) return { error: "Ride not found." };
  if (ride.creatorId !== currentUser?.id) {
    return { error: "Only the ride creator can update this trip." };
  }

  const newStatus = cancelled
    ? "cancelled"
    : getRideSeatsTaken(ride) >= ride.maxRiders
      ? "full"
      : "open";

  const updatedRides = state.rides.map((r) =>
    r.id === rideId ? { ...r, status: newStatus } : r
  );

  const notifs = ride.members
    .filter((id) => id !== currentUser.id)
    .map((memberId) => ({
      id: makeId("n"),
      userId: memberId,
      rideId,
      type: "ride_cancelled",
      title: cancelled ? "Ride cancelled by creator" : "Ride reopened!",
      body: cancelled
        ? `The ${formatDateShort(ride.departureDate)} trip from ${ride.pickupSpot} was cancelled.`
        : `The ${formatDateShort(ride.departureDate)} trip from ${ride.pickupSpot} is back on.`,
      isRead: false,
      createdAt: new Date().toISOString(),
    }));

  return {
    state: {
      ...state,
      rides: updatedRides,
      notifications: [...notifs, ...state.notifications],
    },
  };
}

export function toggleDayAlertLocal(state, alertDate, pickupSpot, currentUser) {
  if (!currentUser) return { error: "Please sign in first." };
  if (!alertDate) return { error: "Select a date to track." };

  const existing = state.dayAlerts.find(
    (da) => da.userId === currentUser.id && da.alertDate === alertDate
  );

  if (existing) {
    return {
      removed: true,
      state: {
        ...state,
        dayAlerts: state.dayAlerts.filter((da) => da.id !== existing.id),
      },
    };
  }

  const newAlert = {
    id: makeId("da"),
    userId: currentUser.id,
    alertDate,
    pickupSpot: pickupSpot || "Any",
    createdAt: new Date().toISOString(),
  };

  return {
    removed: false,
    alert: newAlert,
    state: {
      ...state,
      dayAlerts: [newAlert, ...state.dayAlerts],
    },
  };
}

export function removeDayAlertLocal(state, alertId) {
  return {
    ...state,
    dayAlerts: state.dayAlerts.filter((da) => da.id !== alertId),
  };
}

export function markAllNotificationsReadLocal(state, userId) {
  return {
    ...state,
    notifications: state.notifications.map((n) =>
      n.userId === userId ? { ...n, isRead: true } : n
    ),
  };
}

export function markNotificationReadLocal(state, notifId) {
  return {
    ...state,
    notifications: state.notifications.map((n) =>
      n.id === notifId ? { ...n, isRead: true } : n
    ),
  };
}

export function updateProfileLocal(state, userId, updates) {
  const cleanPhone = normalizeNigerianPhone(updates.phoneWhatsapp);
  if (!isValidNigerianPhone(cleanPhone)) {
    return { error: "Enter a valid Nigerian WhatsApp number (e.g. 0803 123 4567)." };
  }
  const fullName = String(updates.fullName || "").trim();
  if (fullName.length < 2) {
    return { error: "Name must be at least 2 characters." };
  }

  return {
    state: {
      ...state,
      users: state.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              fullName,
              phoneWhatsapp: `0${cleanPhone.slice(3)}`,
              hallOfResidence: updates.hallOfResidence || "",
              department: String(updates.department || "").trim(),
            }
          : u
      ),
    },
  };
}

export function submitReportLocal(state, { rideId, reason, details }, currentUser) {
  if (!currentUser) return { error: "Please sign in first." };
  const report = {
    id: makeId("rep"),
    reporterId: currentUser.id,
    rideId,
    reason,
    details: String(details || "").trim(),
    createdAt: new Date().toISOString(),
  };
  return {
    state: {
      ...state,
      reports: [report, ...state.reports],
    },
  };
}
