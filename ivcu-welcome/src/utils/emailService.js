import emailjs from "@emailjs/browser";
import { FELLOWSHIP_CONFIG, getFirstName } from "../config/fellowship";

const PLACEHOLDER_VALUES = new Set([
  "",
  "your_service_id_here",
  "your_template_id_here",
  "your_public_key_here",
]);

function cleanEnvValue(value) {
  const trimmed = (value || "").trim();
  return PLACEHOLDER_VALUES.has(trimmed) ? "" : trimmed;
}

export function getEmailJSConfig() {
  const serviceId = cleanEnvValue(import.meta.env.VITE_EMAILJS_SERVICE_ID);
  const templateId = cleanEnvValue(import.meta.env.VITE_EMAILJS_TEMPLATE_ID);
  const publicKey = cleanEnvValue(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);

  return {
    serviceId,
    templateId,
    publicKey,
    isConfigured: Boolean(serviceId && templateId && publicKey),
  };
}

/**
 * Builds the EmailJS template parameters passed when sending.
 * Your EmailJS template should reference these exact variable names:
 * {{to_name}}, {{to_email}}, {{first_name}}, {{subject}},
 * {{fellowship_name}}, {{from_name}}
 */
export function buildTemplateParams({ name, email }) {
  const fullName = name.trim().replace(/\s+/g, " ");
  const toEmail = email.trim().toLowerCase();
  const firstName = getFirstName(fullName);

  return {
    to_name: fullName,
    to_email: toEmail,
    email: toEmail,
    first_name: firstName,
    subject: FELLOWSHIP_CONFIG.emailSubject,
    fellowship_name: FELLOWSHIP_CONFIG.fullName,
    from_name: FELLOWSHIP_CONFIG.senderName,
    greeting_line: FELLOWSHIP_CONFIG.greetingLine,
    scripture_verse: FELLOWSHIP_CONFIG.scriptureVerse,
    scripture_ref: FELLOWSHIP_CONFIG.scriptureRef,
  };
}

/**
 * Sends a welcome email via EmailJS when configured,
 * or runs a clearly-labeled preview simulation if keys are not set yet.
 */
export async function sendWelcomeEmail({ name, email }) {
  const config = getEmailJSConfig();
  const templateParams = buildTemplateParams({ name, email });

  if (!config.isConfigured) {
    // Brief delay so the sending state and confirmation flow can be previewed cleanly.
    await new Promise((resolve) => setTimeout(resolve, 650));
    return {
      mode: "demo",
      recipientName: templateParams.to_name,
      recipientEmail: templateParams.to_email,
      firstName: templateParams.first_name,
    };
  }

  const response = await emailjs.send(
    config.serviceId,
    config.templateId,
    templateParams,
    { publicKey: config.publicKey }
  );

  return {
    mode: "live",
    status: response.status,
    recipientName: templateParams.to_name,
    recipientEmail: templateParams.to_email,
    firstName: templateParams.first_name,
  };
}

/**
 * Ready-to-paste EmailJS HTML template matching the in-app live preview.
 */
export function getEmailJSHtmlTemplate() {
  const scheduleRows = FELLOWSHIP_CONFIG.meetingSchedule
    .map(
      (item) => `
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#1B2A4A;font-weight:600;width:44%;">${item.label}</td>
          <td style="padding:6px 0;font-size:13px;color:#5F5B52;">${item.value}</td>
        </tr>`
    )
    .join("");

  const bodyHtml = FELLOWSHIP_CONFIG.bodyParagraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 14px;font-size:14.5px;line-height:1.7;color:#3E3A33;">${paragraph}</p>`
    )
    .join("\n      ");

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background-color:#FAF8F4;font-family:'Helvetica Neue',Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DFD3;border-radius:14px;overflow:hidden;">
      <tr>
        <td style="background:#1B2A4A;padding:30px 28px;text-align:center;">
          <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#ECD9AB;margin-bottom:8px;">Welcome Home</div>
          <div style="font-family:Georgia,serif;font-size:30px;font-weight:600;color:#FFFFFF;letter-spacing:0.04em;">${FELLOWSHIP_CONFIG.shortName}</div>
        </td>
      </tr>
      <tr>
        <td style="height:3px;background:linear-gradient(90deg,#B4831E,#ECD9AB,#B4831E);"></td>
      </tr>
      <tr>
        <td style="padding:30px 28px 24px;">
          <h1 style="margin:0 0 10px;font-family:Georgia,serif;font-size:26px;font-weight:600;color:#1B2A4A;">Dear {{first_name}},</h1>
          <p style="margin:0 0 16px;font-size:15px;font-weight:600;line-height:1.55;color:#936A14;">${FELLOWSHIP_CONFIG.greetingLine}</p>
          ${bodyHtml}
          <div style="margin:22px 0;padding:16px 18px;background:#FCF8EE;border-left:3px solid #C8962E;border-radius:0 8px 8px 0;">
            <p style="margin:0 0 4px;font-family:Georgia,serif;font-size:15.5px;font-style:italic;line-height:1.55;color:#1B2A4A;">${FELLOWSHIP_CONFIG.scriptureVerse}</p>
            <p style="margin:0;font-size:11.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#936A14;">— ${FELLOWSHIP_CONFIG.scriptureRef}</p>
          </div>
          <div style="margin:20px 0 22px;padding:16px 18px;background:#F3F5FA;border-radius:10px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#1B2A4A;margin-bottom:8px;">When We Gather</div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              ${scheduleRows}
            </table>
          </div>
          <p style="margin:0 0 20px;font-size:14.5px;line-height:1.65;color:#3E3A33;">${FELLOWSHIP_CONFIG.closingLine}</p>
          <p style="margin:0;font-size:14.5px;line-height:1.6;color:#3E3A33;">
            ${FELLOWSHIP_CONFIG.signOff}<br />
            <strong style="color:#1B2A4A;">${FELLOWSHIP_CONFIG.signatureTeam}</strong>
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background:#FAF8F4;border-top:1px solid #ECE6DC;text-align:center;font-size:11.5px;color:#7B756A;">
          Sent with warmth by ${FELLOWSHIP_CONFIG.fullName}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
