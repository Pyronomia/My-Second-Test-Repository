import { useMemo, useState } from "react";
import EmailPreview from "./components/EmailPreview";
import { CrossLogoIcon, SettingsIcon } from "./components/Icons";
import SetupModal from "./components/SetupModal";
import WelcomeForm from "./components/WelcomeForm";
import {
  FELLOWSHIP_CONFIG,
  validateEmail,
  validateName,
} from "./config/fellowship";
import { getEmailJSConfig, sendWelcomeEmail } from "./utils/emailService";

export default function App() {
  const emailConfig = useMemo(() => getEmailJSConfig(), []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({ name: "", email: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [statusResult, setStatusResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  function handleNameChange(value) {
    setName(value);
    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: validateName(value) }));
    }
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  function handleEmailChange(value) {
    setEmail(value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nameError = validateName(name);
    const emailError = validateEmail(email);

    if (nameError || emailError) {
      setErrors({ name: nameError, email: emailError });
      return;
    }

    setErrors({ name: "", email: "" });
    setErrorMessage("");
    setStatus("sending");

    try {
      const result = await sendWelcomeEmail({ name, email });
      setStatusResult(result);
      setStatus("success");
    } catch (error) {
      const detail =
        error?.text ||
        error?.message ||
        "Could not send the email. Please check your EmailJS credentials and internet connection.";
      setErrorMessage(detail);
      setStatus("error");
    }
  }

  function handleReset() {
    setName("");
    setEmail("");
    setErrors({ name: "", email: "" });
    setStatus("idle");
    setStatusResult(null);
    setErrorMessage("");
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border-warm/80 bg-canvas/85 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-gold-200 shadow-sm">
              <CrossLogoIcon className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <p className="font-display text-xl font-bold tracking-[0.06em] text-navy-900 leading-none">
                {FELLOWSHIP_CONFIG.shortName}
              </p>
              <p className="text-[11px] font-medium text-ink-muted mt-0.5">
                First-Timer Welcome Desk
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSetupOpen(true)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              emailConfig.isConfigured
                ? "border-[#CBE4D3] bg-[#F3FAF5] text-[#14532D] hover:bg-[#E7F5EB]"
                : "border-gold-200 bg-gold-50 text-[#7A5810] hover:bg-gold-100"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                emailConfig.isConfigured ? "bg-[#166534]" : "bg-gold-500"
              }`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">
              {emailConfig.isConfigured ? "EmailJS Connected" : "Preview Mode"}
            </span>
            <SettingsIcon className="w-3.5 h-3.5 opacity-75" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.01em] text-navy-900 leading-[1.08]">
            Welcome a first-timer{" "}
            <span className="italic text-gold-700">home.</span>
          </h1>
          <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-ink-muted">
            Every first visit matters. Enter a guest&apos;s name and email to
            preview and automatically send a heartfelt welcome from{" "}
            {FELLOWSHIP_CONFIG.fullName}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <WelcomeForm
              name={name}
              email={email}
              errors={errors}
              status={status}
              statusResult={statusResult}
              errorMessage={errorMessage}
              isConfigured={emailConfig.isConfigured}
              onNameChange={handleNameChange}
              onEmailChange={handleEmailChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
              onOpenSetup={() => setIsSetupOpen(true)}
            />
          </div>

          <div className="lg:col-span-7">
            <EmailPreview name={name} email={email} />
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-border-warm/80 py-5 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p>
            &copy; {new Date().getFullYear()} {FELLOWSHIP_CONFIG.fullName}
          </p>
          <button
            type="button"
            onClick={() => setIsSetupOpen(true)}
            className="font-medium text-navy-900 hover:text-gold-700 underline underline-offset-2 cursor-pointer"
          >
            EmailJS Setup Guide
          </button>
        </div>
      </footer>

      <SetupModal
        isOpen={isSetupOpen}
        isConfigured={emailConfig.isConfigured}
        onClose={() => setIsSetupOpen(false)}
      />
    </div>
  );
}
