/**
 * Customize your fellowship's details in this single file.
 * Every text block here automatically updates both the live preview
 * and the variables sent to EmailJS.
 */
export const FELLOWSHIP_CONFIG = {
  shortName: "IVCU",
  fullName: "IVCU Fellowship",
  senderName: "IVCU Welcome Team",
  senderEmailDisplay: "welcome@ivcu-fellowship.org",
  emailSubject: "Welcome to IVCU Fellowship! We're so glad you came",
  scriptureVerse:
    "“Therefore welcome one another as Christ has welcomed you, for the glory of God.”",
  scriptureRef: "Romans 15:7",
  greetingLine: "We are truly grateful you chose to worship with us today.",
  bodyParagraphs: [
    "Walking into a new fellowship for the first time can feel unfamiliar, so we want you to know that you are deeply valued and warmly welcomed here. It was a joy having you join us, and we pray you felt the love of Christ and the warmth of our community.",
    "At IVCU, we are passionate about growing in the Word, praying together, and walking alongside one another as family. Whether you are looking to build meaningful friendships, deepen your faith, or simply find a spiritual home, there is a place for you here.",
  ],
  meetingSchedule: [
    { label: "Sunday Service", value: "Time & venue — update in fellowship.js" },
    { label: "Midweek Fellowship", value: "Day & time — update in fellowship.js" },
  ],
  closingLine:
    "If you have any questions, prayer requests, or would love someone to connect with you this week, simply reply to this email. We would love to hear from you!",
  signOff: "With love and prayers,",
  signatureTeam: "The IVCU Welcome Team",
};

/**
 * Extracts a friendly first name for the greeting line.
 * Falls back to "Friend" when the input is blank.
 */
export function getFirstName(fullName = "") {
  const cleaned = fullName.trim().replace(/\s+/g, " ");
  if (!cleaned) return "Friend";
  return cleaned.split(" ")[0];
}

/**
 * Validates a full name input.
 */
export function validateName(name = "") {
  const trimmed = name.trim();
  if (!trimmed) return "Please enter the first-timer's name.";
  if (trimmed.length < 2) return "Name should be at least 2 characters.";
  return "";
}

/**
 * Validates an email address input.
 */
export function validateEmail(email = "") {
  const trimmed = email.trim();
  if (!trimmed) return "Please enter an email address.";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return "Please enter a valid email address (e.g. grace@example.com).";
  }
  return "";
}
