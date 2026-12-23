import { useState } from "react";
import { FELLOWSHIP_CONFIG, getFirstName } from "../config/fellowship";
import { DesktopIcon, MobileIcon } from "./Icons";

export default function EmailPreview({ name, email }) {
  const [viewport, setViewport] = useState("desktop");

  const firstName = getFirstName(name);
  const displayName = name.trim() ? name.trim().replace(/\s+/g, " ") : "First-Timer";
  const displayEmail = email.trim() ? email.trim() : "recipient@example.com";

  return (
    <section
      aria-labelledby="preview-heading"
      className="bg-surface border border-border-warm rounded-2xl shadow-[0_12px_40px_-22px_rgba(27,42,74,0.22)] overflow-hidden flex flex-col"
    >
      {/* Email client chrome bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border-warm bg-[#F6F3EC] px-4 sm:px-5 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 mr-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D9CFC0]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#D9CFC0]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#D9CFC0]" />
          </div>
          <h2
            id="preview-heading"
            className="text-xs font-semibold tracking-[0.12em] uppercase text-navy-900 truncate"
          >
            Live Email Preview
          </h2>
        </div>

        <div
          className="inline-flex items-center rounded-lg border border-border-warm bg-white p-0.5"
          role="group"
          aria-label="Preview screen width"
        >
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            title="Desktop preview"
            aria-pressed={viewport === "desktop"}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
              viewport === "desktop"
                ? "bg-navy-900 text-white"
                : "text-ink-muted hover:text-navy-900"
            }`}
          >
            <DesktopIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            title="Mobile preview"
            aria-pressed={viewport === "mobile"}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
              viewport === "mobile"
                ? "bg-navy-900 text-white"
                : "text-ink-muted hover:text-navy-900"
            }`}
          >
            <MobileIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>
      </div>

      {/* Email metadata header */}
      <div className="border-b border-border-warm bg-[#FCFBFA] px-5 py-3.5 text-xs space-y-1.5">
        <div className="flex gap-2">
          <span className="w-14 shrink-0 font-semibold text-ink-muted">From</span>
          <span className="text-navy-900 truncate">
            {FELLOWSHIP_CONFIG.senderName}{" "}
            <span className="text-ink-muted font-normal">
              &lt;{FELLOWSHIP_CONFIG.senderEmailDisplay}&gt;
            </span>
          </span>
        </div>
        <div className="flex gap-2">
          <span className="w-14 shrink-0 font-semibold text-ink-muted">To</span>
          <span className="text-navy-900 truncate">
            {displayName}{" "}
            <span
              className={`font-normal ${
                email.trim() ? "text-navy-700" : "text-[#9D978B]"
              }`}
            >
              &lt;{displayEmail}&gt;
            </span>
          </span>
        </div>
        <div className="flex gap-2">
          <span className="w-14 shrink-0 font-semibold text-ink-muted">
            Subject
          </span>
          <span className="font-semibold text-navy-900">
            {FELLOWSHIP_CONFIG.emailSubject}
          </span>
        </div>
      </div>

      {/* Email body canvas */}
      <div className="bg-[#FAF8F4] p-4 sm:p-6 flex justify-center flex-1">
        <article
          className={`w-full bg-white border border-border-warm rounded-xl overflow-hidden shadow-[0_8px_28px_-18px_rgba(27,42,74,0.28)] transition-all duration-300 ${
            viewport === "mobile" ? "max-w-[340px]" : "max-w-[540px]"
          }`}
        >
          {/* Email Banner */}
          <header className="bg-navy-900 px-6 py-7 text-center">
            <p className="text-[10.5px] font-semibold tracking-[0.24em] uppercase text-gold-200 mb-1.5">
              Welcome Home
            </p>
            <p className="font-display text-3xl font-semibold tracking-[0.06em] text-white leading-none">
              {FELLOWSHIP_CONFIG.shortName}
            </p>
          </header>
          <div className="h-[3px] bg-gradient-to-r from-gold-600 via-gold-200 to-gold-600" />

          {/* Email Content */}
          <div className={viewport === "mobile" ? "p-5" : "p-7"}>
            <h3 className="font-display text-[26px] font-semibold text-navy-900 leading-tight">
              Dear{" "}
              <span
                className={
                  name.trim()
                    ? "text-navy-900"
                    : "text-gold-700 underline decoration-gold-200 underline-offset-4"
                }
              >
                {firstName}
              </span>
              ,
            </h3>

            <p className="mt-2.5 text-[14.5px] font-semibold leading-snug text-gold-700">
              {FELLOWSHIP_CONFIG.greetingLine}
            </p>

            <div className="mt-4 space-y-3.5 text-[13.5px] leading-[1.7] text-[#3E3A33]">
              {FELLOWSHIP_CONFIG.bodyParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <blockquote className="my-5 rounded-r-lg border-l-[3px] border-gold-500 bg-gold-50 px-4 py-3.5">
              <p className="font-display text-[17px] italic leading-snug text-navy-900">
                {FELLOWSHIP_CONFIG.scriptureVerse}
              </p>
              <footer className="mt-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase text-gold-700">
                — {FELLOWSHIP_CONFIG.scriptureRef}
              </footer>
            </blockquote>

            <div className="my-5 rounded-xl bg-navy-50 px-4 py-3.5">
              <p className="text-[10.5px] font-bold tracking-[0.16em] uppercase text-navy-900 mb-2">
                When We Gather
              </p>
              <dl className="space-y-1.5 text-xs">
                {FELLOWSHIP_CONFIG.meetingSchedule.map((item) => (
                  <div
                    key={item.label}
                    className={`flex gap-2 ${
                      viewport === "mobile"
                        ? "flex-col gap-0.5"
                        : "justify-between items-baseline"
                    }`}
                  >
                    <dt className="font-semibold text-navy-900 shrink-0">
                      {item.label}
                    </dt>
                    <dd className="text-ink-muted">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="text-[13.5px] leading-[1.65] text-[#3E3A33]">
              {FELLOWSHIP_CONFIG.closingLine}
            </p>

            <p className="mt-5 text-[13.5px] leading-relaxed text-[#3E3A33]">
              {FELLOWSHIP_CONFIG.signOff}
              <br />
              <strong className="font-semibold text-navy-900">
                {FELLOWSHIP_CONFIG.signatureTeam}
              </strong>
            </p>
          </div>

          {/* Email Footer */}
          <footer className="border-t border-[#ECE6DC] bg-canvas px-6 py-3.5 text-center text-[11px] text-[#7B756A]">
            Sent with warmth by {FELLOWSHIP_CONFIG.fullName}
          </footer>
        </article>
      </div>
    </section>
  );
}
