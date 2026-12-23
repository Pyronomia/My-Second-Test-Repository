export const APP_NAME = "UIRide";
export const MAX_RIDERS = 4;
export const DEMO_INVITE_CODE = "UI-MONIYA-26";

export const PICKUP_SPOTS = [
  "UI Main Gate",
  "SUB (Student Union)",
  "Mellanby Hall",
  "Tedder Hall",
  "Kuti Hall",
  "Bello Hall",
  "Queen Elizabeth II Hall",
  "Idia Hall",
  "Nnamdi Azikiwe Hall",
  "Independence Hall",
  "Obafemi Awolowo Hall",
  "Alexander Brown Hall (ABH)",
  "Faculty of Science",
  "Faculty of Technology",
  "Pre-Clinical / UI Second Gate",
];

export const UI_HALLS = [
  "Mellanby Hall",
  "Tedder Hall",
  "Kuti Hall",
  "Sultan Bello Hall",
  "Queen Elizabeth II Hall",
  "Idia Hall",
  "Nnamdi Azikiwe Hall",
  "Independence Hall",
  "Obafemi Awolowo Hall",
  "Alexander Brown Hall (UCH)",
  "Abdulsalami Abubakar Hall",
  "Off-Campus (Agbowo / Bodija / Orogun)",
];

export const TRAIN_TARGETS = [
  "Morning Train (8:00 AM — Lagos)",
  "Midday Train (12:00 PM — Lagos)",
  "Afternoon Train (4:00 PM — Lagos)",
  "Flexible / Heading to Moniya",
];

export const REPORT_REASONS = [
  "Suspicious or non-UI account",
  "No-show after confirming ride",
  "Wrong contact or spam number",
  "Safety or harassment concern",
  "Other issue",
];

export const UI_EMAIL_REGEX = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*ui\.edu\.ng$/i;

export function isUIEmail(email) {
  return UI_EMAIL_REGEX.test(String(email || "").trim());
}

export function normalizeNigerianPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length === 13) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `234${digits.slice(1)}`;
  if (digits.length === 10) return `234${digits}`;
  return digits;
}

export function isValidNigerianPhone(raw) {
  const normalized = normalizeNigerianPhone(raw);
  return /^234[789][01]\d{8}$/.test(normalized);
}

export function formatPhoneDisplay(raw) {
  const normalized = normalizeNigerianPhone(raw);
  if (normalized.length === 13 && normalized.startsWith("234")) {
    const local = `0${normalized.slice(3)}`;
    return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
  }
  return String(raw || "");
}

export function buildWhatsAppLink(rawPhone, ride) {
  const phone = normalizeNigerianPhone(rawPhone);
  const dateLabel = ride ? formatDateShort(ride.departureDate) : "our trip";
  const timeLabel = ride ? formatTime12h(ride.departureTime) : "";
  const message = ride
    ? `Hi! I'm from UIRide for our Bolt ride to Moniya Train Station on ${dateLabel} at ${timeLabel} from ${ride.pickupSpot}.`
    : "Hi! Connecting from UIRide about our Bolt ride to Moniya Train Station.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function toLocalISODate(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDateShort(isoDate) {
  if (!isoDate) return "";
  const today = toLocalISODate(0);
  const tomorrow = toLocalISODate(1);
  if (isoDate === today) return "Today";
  if (isoDate === tomorrow) return "Tomorrow";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatDateFull(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatTime12h(timeStr) {
  if (!timeStr) return "";
  const [hh, mm] = String(timeStr).split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const hour12 = hh % 12 || 12;
  return `${hour12}:${String(mm || 0).padStart(2, "0")} ${suffix}`;
}

export function formatNaira(amount) {
  const num = Math.round(Number(amount) || 0);
  return `₦${num.toLocaleString("en-NG")}`;
}

export function getInitials(name) {
  return String(name || "UI")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function getRideSeatsTaken(ride) {
  return (ride.members?.length || 0) + (ride.extraTaken || 0);
}

export function getFarePerPerson(estimatedFare, ridersCount) {
  const count = Math.max(1, ridersCount);
  return Math.ceil((Number(estimatedFare) || 6000) / count / 50) * 50;
}

export function relativeTime(isoString) {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
