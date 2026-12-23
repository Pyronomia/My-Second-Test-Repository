import { useEffect, useMemo, useState } from "react";
import { AlertsView } from "./components/AlertsView";
import { AuthModal } from "./components/AuthModal";
import { FareSplitCard } from "./components/FareSplitCard";
import {
  BellIcon,
  CarIcon,
  PlusIcon,
  SearchIcon,
  TrainIcon,
  UserIcon,
} from "./components/Icons";
import { PostRideModal } from "./components/PostRideModal";
import { ProfileView } from "./components/ProfileView";
import { ReportModal } from "./components/ReportModal";
import { RideCard } from "./components/RideCard";
import { RideDetailModal } from "./components/RideDetailModal";
import { Toast } from "./components/Toast";
import {
  PICKUP_SPOTS,
  formatDateShort,
  getRideSeatsTaken,
  toLocalISODate,
} from "./lib/config";
import {
  createRideLocal,
  joinRideLocal,
  leaveRideLocal,
  loadLocalState,
  loginUserLocal,
  markAllNotificationsReadLocal,
  markNotificationReadLocal,
  registerUserLocal,
  removeDayAlertLocal,
  resetLocalState,
  saveLocalState,
  setRideCancelledLocal,
  submitReportLocal,
  toggleDayAlertLocal,
  updateProfileLocal,
} from "./lib/store";

export default function App() {
  const [state, setState] = useState(() => loadLocalState());
  const [activeTab, setActiveTab] = useState("rides");
  const [selectedRideId, setSelectedRideId] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [reportRideId, setReportRideId] = useState(null);
  const [toast, setToast] = useState(null);

  // Filters
  const [dayFilter, setDayFilter] = useState("all");
  const [pickupFilter, setPickupFilter] = useState("All");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [femaleOnlyFilter, setFemaleOnlyFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message, tone = "success") {
    setToast({ message, tone });
  }

  const usersById = useMemo(() => {
    const map = {};
    state.users.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [state.users]);

  const currentUser = usersById[state.currentUserId] || null;
  const selectedRide = state.rides.find((r) => r.id === selectedRideId) || null;

  const userNotifications = useMemo(
    () =>
      state.notifications
        .filter((n) => n.userId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [state.notifications, currentUser?.id]
  );

  const unreadCount = userNotifications.filter((n) => !n.isRead).length;

  const userDayAlerts = useMemo(
    () =>
      state.dayAlerts
        .filter((da) => da.userId === currentUser?.id)
        .sort((a, b) => a.alertDate.localeCompare(b.alertDate)),
    [state.dayAlerts, currentUser?.id]
  );

  const myRides = useMemo(
    () =>
      state.rides
        .filter((r) => currentUser && r.members.includes(currentUser.id))
        .sort((a, b) =>
          `${a.departureDate} ${a.departureTime}`.localeCompare(
            `${b.departureDate} ${b.departureTime}`
          )
        ),
    [state.rides, currentUser]
  );

  const todayISO = toLocalISODate(0);
  const tomorrowISO = toLocalISODate(1);

  const filteredRides = useMemo(() => {
    return state.rides
      .filter((r) => {
        // Hide past rides
        if (r.departureDate < todayISO) return false;
        if (dayFilter === "today" && r.departureDate !== todayISO) return false;
        if (dayFilter === "tomorrow" && r.departureDate !== tomorrowISO) return false;
        if (pickupFilter !== "All" && r.pickupSpot !== pickupFilter) return false;
        if (femaleOnlyFilter && !r.femaleOnly) return false;
        if (onlyOpen) {
          if (r.status === "cancelled" || r.status === "full") return false;
          if (getRideSeatsTaken(r) >= r.maxRiders) return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const hostName = usersById[r.creatorId]?.fullName?.toLowerCase() || "";
          const haystack = `${r.pickupSpot} ${r.trainTarget} ${r.notes} ${hostName}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) =>
        `${a.departureDate} ${a.departureTime}`.localeCompare(
          `${b.departureDate} ${b.departureTime}`
        )
      );
  }, [
    state.rides,
    todayISO,
    tomorrowISO,
    dayFilter,
    pickupFilter,
    femaleOnlyFilter,
    onlyOpen,
    searchQuery,
    usersById,
  ]);

  const openRidesCount = state.rides.filter(
    (r) =>
      r.departureDate >= todayISO &&
      r.status === "open" &&
      getRideSeatsTaken(r) < r.maxRiders
  ).length;

  function ensureSignedIn() {
    if (!currentUser) {
      setShowAuthModal(true);
      notify("Sign in with your UI student account first.", "error");
      return false;
    }
    return true;
  }

  function handleRegister(payload) {
    const res = registerUserLocal(state, payload);
    if (res.error) return res;
    setState(res.state);
    notify(res.notice || "Account created!");
    return { ok: true };
  }

  function handleLogin(email) {
    const res = loginUserLocal(state, email);
    if (res.error) return res;
    setState(res.state);
    notify(res.notice || "Signed in!");
    return { ok: true };
  }

  function handlePostRide(payload) {
    if (!ensureSignedIn()) return { error: "Sign in required." };
    const res = createRideLocal(state, payload, currentUser);
    if (res.error) return res;
    setState(res.state);
    setActiveTab("rides");
    const alertNote =
      res.matchedCount > 0
        ? ` ${res.matchedCount} subscribed student(s) notified.`
        : "";
    notify(`Ride posted for ${formatDateShort(res.ride.departureDate)}!${alertNote}`);
    return { ok: true };
  }

  function handleJoinRide(rideId) {
    if (!ensureSignedIn()) return;
    const res = joinRideLocal(state, rideId, currentUser);
    if (res.error) {
      notify(res.error, "error");
      return;
    }
    setState(res.state);
    setSelectedRideId(rideId);
    notify(
      res.becomesFull
        ? "You got the last seat (4/4)! WhatsApp contacts unlocked."
        : "Seat reserved! WhatsApp contacts are now unlocked."
    );
  }

  function handleLeaveRide(rideId) {
    const res = leaveRideLocal(state, rideId, currentUser);
    if (res.error) {
      notify(res.error, "error");
      return;
    }
    setState(res.state);
    notify("You left the ride. That seat is now open for another student.");
  }

  function handleToggleCancel(rideId, cancelled) {
    const res = setRideCancelledLocal(state, rideId, currentUser, cancelled);
    if (res.error) {
      notify(res.error, "error");
      return;
    }
    setState(res.state);
    notify(cancelled ? "Ride cancelled and riders notified." : "Ride reopened!");
  }

  function handleAddDayAlert(alertDate, pickupSpot) {
    if (!ensureSignedIn()) return;
    const res = toggleDayAlertLocal(state, alertDate, pickupSpot, currentUser);
    if (res.error) {
      notify(res.error, "error");
      return;
    }
    setState(res.state);
    notify(
      res.removed
        ? `Alert removed for ${formatDateShort(alertDate)}.`
        : `Alert active for ${formatDateShort(alertDate)}!`
    );
  }

  function handleRemoveDayAlert(alertId) {
    setState((prev) => removeDayAlertLocal(prev, alertId));
    notify("Day alert removed.");
  }

  function handleMarkAllRead() {
    if (!currentUser) return;
    setState((prev) => markAllNotificationsReadLocal(prev, currentUser.id));
    notify("All notifications marked as read.");
  }

  function handleOpenRideFromAlert(rideId, notifId) {
    if (notifId) {
      setState((prev) => markNotificationReadLocal(prev, notifId));
    }
    setSelectedRideId(rideId);
  }

  function handleUpdateProfile(updates) {
    if (!currentUser) return { error: "Not signed in." };
    const res = updateProfileLocal(state, currentUser.id, updates);
    if (res.error) return res;
    setState(res.state);
    notify("Profile updated!");
    return { ok: true };
  }

  function handleReportSubmit(payload) {
    if (!ensureSignedIn()) return;
    const res = submitReportLocal(state, payload, currentUser);
    if (res.error) {
      notify(res.error, "error");
      return;
    }
    setState(res.state);
    notify("Report submitted. Thank you for helping keep UIRide safe.");
  }

  function handleCopyPhone(formatted) {
    navigator.clipboard?.writeText(formatted).catch(() => {});
    notify(`Copied ${formatted}`);
  }

  function handleSwitchUser(userId) {
    const user = usersById[userId];
    if (!user) return;
    setState((prev) => ({ ...prev, currentUserId: userId }));
    notify(`Switched demo user to ${user.fullName.split(" ")[0]}.`);
  }

  function handleResetDemo() {
    setState(resetLocalState());
    setSelectedRideId(null);
    notify("Demo data reset to fresh UI → Moniya rides.");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1C1917]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-[#0F5132] text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("rides")}
            className="flex items-center gap-2.5 cursor-pointer text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
              <TrainIcon className="w-5 h-5 text-amber-300" />
            </div>
            <div className="leading-tight">
              <div className="text-base font-extrabold tracking-tight">UIRide</div>
              <div className="text-[11px] text-emerald-100/90 font-medium">
                UI → Moniya Station
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab("rides")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "rides"
                  ? "bg-white text-[#0F5132]"
                  : "text-emerald-50 hover:bg-white/10"
              }`}
            >
              Rides ({openRidesCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("alerts")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === "alerts"
                  ? "bg-white text-[#0F5132]"
                  : "text-emerald-50 hover:bg-white/10"
              }`}
            >
              Alerts
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-[#0A3622] text-[10px] font-extrabold">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "profile"
                  ? "bg-white text-[#0F5132]"
                  : "text-emerald-50 hover:bg-white/10"
              }`}
            >
              {currentUser ? currentUser.fullName.split(" ")[0] : "Profile"}
            </button>
          </nav>

          {/* Primary Action */}
          <button
            type="button"
            onClick={() => (ensureSignedIn() ? setShowPostModal(true) : null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0A3622] text-xs font-extrabold transition-colors cursor-pointer shadow-xs shrink-0"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Post Ride</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-5 pb-28 md:pb-12">
        {activeTab === "rides" && (
          <div className="space-y-4">
            {/* Hero Summary Banner */}
            <section className="rounded-3xl bg-gradient-to-br from-[#0F5132] via-[#125E3A] to-[#0A3622] text-white p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold">
                  UI Students Only · Max 4 per Bolt
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                  Split a Bolt to Moniya Train Station
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl">
                  Post when you’re leaving campus, grab an open seat, and unlock fellow students’ WhatsApp numbers to split the fare equally.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5 text-center">
                  <div className="text-xl font-extrabold text-amber-300">
                    {openRidesCount}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-100">
                    Open rides
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("alerts")}
                  className="bg-white/10 hover:bg-white/20 border border-white/15 rounded-2xl px-4 py-2.5 text-center transition-colors cursor-pointer"
                >
                  <div className="text-xl font-extrabold text-white">
                    {userDayAlerts.length}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-100">
                    Day alerts
                  </div>
                </button>
              </div>
            </section>

            {/* Quick Bolt Fare Split Strip */}
            <FareSplitCard compact defaultFare={6000} />

            {/* Search & Filters */}
            <section className="space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <SearchIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search hall, train time, or host..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                  />
                </div>
                <select
                  value={pickupFilter}
                  onChange={(e) => setPickupFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  aria-label="Filter by pickup spot"
                >
                  <option value="All">All UI Pickup Spots</option>
                  {PICKUP_SPOTS.map((spot) => (
                    <option key={spot} value={spot}>
                      {spot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: "all", label: "All Days" },
                  { id: "today", label: "Today" },
                  { id: "tomorrow", label: "Tomorrow" },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setDayFilter(chip.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      dayFilter === chip.id
                        ? "bg-[#0F5132] text-white"
                        : "bg-white border border-stone-200 text-stone-700 hover:border-emerald-300"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setOnlyOpen((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    onlyOpen
                      ? "bg-amber-500 text-white"
                      : "bg-white border border-stone-200 text-stone-700 hover:border-amber-300"
                  }`}
                >
                  Open seats only
                </button>
                <button
                  type="button"
                  onClick={() => setFemaleOnlyFilter((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    femaleOnlyFilter
                      ? "bg-rose-600 text-white"
                      : "bg-white border border-stone-200 text-stone-700 hover:border-rose-300"
                  }`}
                >
                  Female riders only
                </button>
              </div>
            </section>

            {/* Ride Feed Grid */}
            {filteredRides.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-stone-300 p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#0F5132] flex items-center justify-center mx-auto">
                  <CarIcon className="w-6 h-6" />
                </div>
                <h2 className="text-base font-extrabold text-stone-900">
                  No matching rides yet
                </h2>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Post your departure time so other UI students heading to Moniya can join you, or set a Day Alert to get notified.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => (ensureSignedIn() ? setShowPostModal(true) : null)}
                    className="px-4 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
                  >
                    Post a Ride
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("alerts")}
                    className="px-4 py-2 rounded-xl bg-stone-100 text-stone-800 text-xs font-bold cursor-pointer"
                  >
                    Set Day Alert
                  </button>
                </div>
              </div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRides.map((ride) => (
                  <RideCard
                    key={ride.id}
                    ride={ride}
                    creator={usersById[ride.creatorId]}
                    currentUserId={currentUser?.id}
                    onOpen={(id) => setSelectedRideId(id)}
                    onQuickJoin={handleJoinRide}
                  />
                ))}
              </section>
            )}
          </div>
        )}

        {activeTab === "alerts" && (
          <AlertsView
            dayAlerts={userDayAlerts}
            notifications={userNotifications}
            onAddDayAlert={handleAddDayAlert}
            onRemoveDayAlert={handleRemoveDayAlert}
            onMarkAllRead={handleMarkAllRead}
            onOpenRide={handleOpenRideFromAlert}
            onNotifyToast={notify}
          />
        )}

        {activeTab === "profile" && (
          <ProfileView
            currentUser={currentUser}
            allUsers={state.users}
            myRides={myRides}
            onUpdateProfile={handleUpdateProfile}
            onSwitchUser={handleSwitchUser}
            onOpenRide={(id) => setSelectedRideId(id)}
            onOpenAuth={() => setShowAuthModal(true)}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 safe-pb">
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab("rides")}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
              activeTab === "rides" ? "text-[#0F5132]" : "text-stone-400"
            }`}
          >
            <CarIcon className="w-5 h-5" />
            Rides
          </button>
          <button
            type="button"
            onClick={() => (ensureSignedIn() ? setShowPostModal(true) : null)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-amber-600 cursor-pointer"
          >
            <PlusIcon className="w-5 h-5" />
            Post
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("alerts")}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
              activeTab === "alerts" ? "text-[#0F5132]" : "text-stone-400"
            }`}
          >
            <div className="relative">
              <BellIcon className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            Alerts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
              activeTab === "profile" ? "text-[#0F5132]" : "text-stone-400"
            }`}
          >
            <UserIcon className="w-5 h-5" />
            Profile
          </button>
        </div>
      </nav>

      {/* Modals */}
      <RideDetailModal
        ride={selectedRide}
        usersById={usersById}
        currentUserId={currentUser?.id}
        onClose={() => setSelectedRideId(null)}
        onJoin={handleJoinRide}
        onLeave={handleLeaveRide}
        onToggleCancel={handleToggleCancel}
        onReport={(id) => setReportRideId(id)}
        onCopy={handleCopyPhone}
      />

      <PostRideModal
        open={showPostModal}
        onClose={() => setShowPostModal(false)}
        onSubmit={handlePostRide}
        defaultPickup={currentUser?.hallOfResidence && PICKUP_SPOTS.includes(currentUser.hallOfResidence) ? currentUser.hallOfResidence : "UI Main Gate"}
      />

      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onRegister={handleRegister}
        onLogin={handleLogin}
        sampleUsers={state.users}
        onQuickSwitch={handleSwitchUser}
      />

      <ReportModal
        rideId={reportRideId}
        onClose={() => setReportRideId(null)}
        onSubmit={handleReportSubmit}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
