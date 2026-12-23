import {
  AlertCircleIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  MailSendIcon,
  SpinnerIcon,
  UserIcon,
} from "./Icons";

export default function WelcomeForm({
  name,
  email,
  errors,
  status,
  statusResult,
  errorMessage,
  isConfigured,
  onNameChange,
  onEmailChange,
  onSubmit,
  onReset,
  onOpenSetup,
}) {
  const isSending = status === "sending";
  const isSuccess = status === "success";

  return (
    <section
      aria-labelledby="form-heading"
      className="bg-surface border border-border-warm rounded-2xl shadow-[0_12px_40px_-22px_rgba(27,42,74,0.22)] p-6 sm:p-8"
    >
      <div className="mb-6">
        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-gold-700 mb-2">
          First-Timer Details
        </p>
        <h2
          id="form-heading"
          className="font-display text-3xl sm:text-[32px] font-semibold leading-tight text-navy-900"
        >
          Send a warm welcome
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Enter the guest&apos;s name and email below. The welcome note on the
          right updates instantly before you send.
        </p>
      </div>

      {isSuccess && statusResult ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-soft-fade-up rounded-xl border border-[#CBE4D3] bg-[#F3FAF5] p-6 text-center"
        >
          <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-[#166534] text-white animate-check-pop">
            <CheckCircleIcon className="w-6 h-6" />
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#14532D]">
            {statusResult.mode === "live"
              ? `Welcome email sent to ${statusResult.firstName}!`
              : `Preview complete for ${statusResult.firstName}`}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#2C523B]">
            {statusResult.mode === "live" ? (
              <>
                A personal welcome message has been delivered to{" "}
                <strong className="font-semibold">
                  {statusResult.recipientEmail}
                </strong>
                .
              </>
            ) : (
              <>
                EmailJS isn&apos;t connected yet, so no real email was sent to{" "}
                <strong className="font-semibold">
                  {statusResult.recipientEmail}
                </strong>
                . Add your EmailJS keys to <code className="px-1 py-0.5 rounded bg-white/80 text-xs">.env</code> to send live emails.
              </>
            )}
          </p>

          <div className="mt-5 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 cursor-pointer"
            >
              Welcome another first-timer
            </button>
            {statusResult.mode !== "live" && (
              <button
                type="button"
                onClick={onOpenSetup}
                className="inline-flex items-center justify-center rounded-xl border border-gold-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-gold-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 cursor-pointer"
              >
                Connect EmailJS
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="first-timer-name"
              className="block text-sm font-semibold text-navy-900 mb-1.5"
            >
              Full name <span className="text-gold-600">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-ink-muted/70">
                <UserIcon className="w-[18px] h-[18px]" />
              </span>
              <input
                id="first-timer-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Grace Adeyemi"
                value={name}
                onChange={(event) => onNameChange(event.target.value)}
                disabled={isSending}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={`w-full rounded-xl border bg-[#FCFBF9] pl-11 pr-4 py-3 text-[15px] text-ink placeholder:text-[#9D978B] transition focus:outline-none focus:bg-white disabled:opacity-60 ${
                  errors.name
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                    : "border-border-warm focus:border-navy-900 focus:ring-4 focus:ring-navy-900/10"
                }`}
              />
            </div>
            {errors.name && (
              <p
                id="name-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" />
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="first-timer-email"
              className="block text-sm font-semibold text-navy-900 mb-1.5"
            >
              Email address <span className="text-gold-600">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-ink-muted/70">
                <EnvelopeIcon className="w-[18px] h-[18px]" />
              </span>
              <input
                id="first-timer-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="e.g. grace@example.com"
                value={email}
                onChange={(event) => onEmailChange(event.target.value)}
                disabled={isSending}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`w-full rounded-xl border bg-[#FCFBF9] pl-11 pr-4 py-3 text-[15px] text-ink placeholder:text-[#9D978B] transition focus:outline-none focus:bg-white disabled:opacity-60 ${
                  errors.email
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                    : "border-border-warm focus:border-navy-900 focus:ring-4 focus:ring-navy-900/10"
                }`}
              />
            </div>
            {errors.email && (
              <p
                id="email-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" />
                {errors.email}
              </p>
            )}
          </div>

          {status === "error" && errorMessage && (
            <div
              role="alert"
              className="animate-soft-fade-up flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircleIcon className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {!isConfigured && (
            <div className="rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-xs leading-relaxed text-[#6E5111]">
              <strong className="font-semibold text-navy-900">
                Preview mode active.
              </strong>{" "}
              You can test the full flow right now. When you&apos;re ready to
              send real emails,{" "}
              <button
                type="button"
                onClick={onOpenSetup}
                className="font-semibold underline underline-offset-2 text-navy-900 hover:text-gold-700 cursor-pointer"
              >
                connect EmailJS in 3 steps
              </button>
              .
            </div>
          )}

          <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              disabled={isSending}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_6px_20px_-8px_rgba(27,42,74,0.65)] transition hover:bg-navy-800 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSending ? (
                <>
                  <SpinnerIcon className="w-4 h-4" />
                  Sending welcome email…
                </>
              ) : (
                <>
                  <MailSendIcon className="w-4 h-4" />
                  {isConfigured ? "Send Welcome Email" : "Test Send (Preview Mode)"}
                </>
              )}
            </button>

            {(name || email) && !isSending && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center justify-center rounded-xl border border-border-warm bg-white px-4 py-3.5 text-sm font-medium text-ink-muted transition hover:text-navy-900 hover:border-navy-900/30 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
