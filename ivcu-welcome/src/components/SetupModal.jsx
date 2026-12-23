import { useEffect, useState } from "react";
import { getEmailJSHtmlTemplate } from "../utils/emailService";
import { CheckIcon, CloseIcon, CopyIcon } from "./Icons";

const TEMPLATE_VARIABLES = [
  "{{to_name}}",
  "{{to_email}}",
  "{{first_name}}",
  "{{subject}}",
  "{{from_name}}",
];

const ENV_SNIPPET = `VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key`;

export default function SetupModal({ isOpen, isConfigured, onClose }) {
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function copyText(text, setCopied) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older or restricted clipboard contexts
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="animate-soft-fade-up w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-border-warm bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border-warm bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-gold-700">
              EmailJS Integration
            </p>
            <h2
              id="setup-modal-title"
              className="font-display text-2xl font-semibold text-navy-900"
            >
              Connect automatic email sending
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="rounded-lg p-1.5 text-ink-muted transition hover:bg-canvas hover:text-navy-900 cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm leading-relaxed text-[#3E3A33]">
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              isConfigured
                ? "border-[#CBE4D3] bg-[#F3FAF5] text-[#14532D]"
                : "border-gold-200 bg-gold-50 text-[#6E5111]"
            }`}
          >
            {isConfigured
              ? "EmailJS keys are detected in your environment. Form submissions will send real emails."
              : "Currently in Preview Mode. Complete the 3 steps below to send real welcome emails for free using EmailJS."}
          </div>

          <ol className="space-y-5">
            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white mt-0.5">
                1
              </span>
              <div>
                <h3 className="font-semibold text-navy-900">
                  Create a free EmailJS account &amp; connect Gmail
                </h3>
                <p className="mt-1 text-ink-muted text-[13px]">
                  Sign up at{" "}
                  <a
                    href="https://www.emailjs.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-navy-900 underline underline-offset-2 hover:text-gold-700"
                  >
                    emailjs.com
                  </a>
                  , open <strong>Email Services</strong>, connect your
                  fellowship&apos;s email account, and copy your{" "}
                  <strong>Service ID</strong>.
                </p>
              </div>
            </li>

            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white mt-0.5">
                2
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-navy-900">
                  Create an email template
                </h3>
                <p className="mt-1 text-ink-muted text-[13px]">
                  In <strong>Email Templates</strong>, set{" "}
                  <strong>To Email</strong> to{" "}
                  <code className="rounded bg-canvas px-1.5 py-0.5 text-xs text-navy-900">
                    {"{{to_email}}"}
                  </code>
                  , <strong>Subject</strong> to{" "}
                  <code className="rounded bg-canvas px-1.5 py-0.5 text-xs text-navy-900">
                    {"{{subject}}"}
                  </code>
                  , then paste the styled HTML template below into the Code
                  editor.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {TEMPLATE_VARIABLES.map((variable) => (
                    <code
                      key={variable}
                      className="rounded-md border border-border-warm bg-canvas px-2 py-0.5 text-[11.5px] font-medium text-navy-900"
                    >
                      {variable}
                    </code>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(getEmailJSHtmlTemplate(), setCopiedHtml)
                  }
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-navy-900/20 bg-navy-50 px-3.5 py-2 text-xs font-semibold text-navy-900 transition hover:bg-navy-100 cursor-pointer"
                >
                  {copiedHtml ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 text-[#166534]" />
                      Copied HTML Template!
                    </>
                  ) : (
                    <>
                      <CopyIcon className="w-3.5 h-3.5" />
                      Copy HTML Email Template
                    </>
                  )}
                </button>
              </div>
            </li>

            <li className="flex gap-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white mt-0.5">
                3
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-navy-900">
                  Add your keys to <code className="text-xs">.env</code> &amp;
                  restart Vite
                </h3>
                <p className="mt-1 text-ink-muted text-[13px]">
                  Copy <code className="text-xs">.env.example</code> to{" "}
                  <code className="text-xs">.env</code> inside{" "}
                  <code className="text-xs">ivcu-welcome/</code>, paste your
                  three IDs (find your Public Key under{" "}
                  <strong>Account → General</strong>), then restart{" "}
                  <code className="text-xs">npm run dev</code>.
                </p>
                <div className="relative mt-2.5">
                  <pre className="overflow-x-auto rounded-xl bg-navy-950 px-4 py-3 text-[12px] leading-relaxed text-[#E7EBF3]">
                    {ENV_SNIPPET}
                  </pre>
                  <button
                    type="button"
                    onClick={() => copyText(ENV_SNIPPET, setCopiedEnv)}
                    className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/20 cursor-pointer"
                  >
                    {copiedEnv ? (
                      <>
                        <CheckIcon className="w-3 h-3 text-gold-200" />
                        Copied
                      </>
                    ) : (
                      <>
                        <CopyIcon className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </li>
          </ol>

          <p className="border-t border-border-warm pt-4 text-xs text-ink-muted">
            Tip: To customize your fellowship&apos;s meeting days, venue,
            scripture, or message wording, edit{" "}
            <code className="rounded bg-canvas px-1 py-0.5 text-navy-900">
              src/config/fellowship.js
            </code>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
