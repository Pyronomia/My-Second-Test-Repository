import { useState } from "react";
import { Eye, EyeOff, ArrowRight, Globe2, Timer, Layers, Sparkles, CheckCircle2 } from "lucide-react";
import { Logo } from "./Logo";
import { CountryVisual, FlagBadge } from "./CountryVisual";
import { COUNTRIES } from "../data/countries";
import { registerUser, signInUser } from "../utils/storage";

const PREVIEW_CODES = ["jp", "br", "ng", "fr"];

export function AuthLanding({ onAuthenticated }) {
  const [tab, setTab] = useState("signup"); // "signup" | "signin"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const previewCountries = PREVIEW_CODES.map((code) => COUNTRIES.find((c) => c.iso2 === code)).filter(Boolean);

  function switchTab(next) {
    setTab(next);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (tab === "signup") {
      if (name.trim().length < 2) {
        setError("Please enter your name (at least 2 characters).");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match. Please check and try again.");
        return;
      }
    }

    setLoading(true);
    try {
      const result =
        tab === "signup"
          ? await registerUser({ name, email: cleanEmail, password })
          : await signInUser({ email: cleanEmail, password });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onAuthenticated(result.user);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen atlas-bg flex flex-col">
      {/* Subtle top header */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between">
        <Logo size="md" />
        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#14213D]/65 bg-white/75 backdrop-blur-sm border border-[#14213D]/10 px-3.5 py-2 rounded-full">
          <Globe2 className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>{COUNTRIES.length} countries &amp; capitals</span>
        </div>
      </header>

      {/* Main split landing */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 lg:py-12 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Hero Column */}
        <section className="lg:col-span-7 space-y-7 animate-pop-in">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B]/20 text-[#92400E] px-3.5 py-1.5 text-xs font-bold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            Play. Explore. Master the Map.
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] tracking-tight text-[#14213D]">
            Know every{" "}
            <span className="relative inline-block">
              <span className="relative z-10 text-[#2563EB]">country</span>
              <span className="absolute bottom-1 left-0 right-0 h-3 bg-[#F59E0B]/35 -rotate-1 rounded-sm -z-0" />
            </span>{" "}
            and its capital like a game.
          </h1>

          <p className="text-base sm:text-lg text-[#14213D]/72 max-w-xl leading-relaxed">
            Study crisp illustrated country cards, race the 60-second clock with hearts and lightbulb hints, or practice endlessly at your own pace.
          </p>

          {/* Interactive preview deck */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {previewCountries.map((country, idx) => (
              <div
                key={country.iso2}
                className={`bg-white rounded-2xl p-2 border border-[#14213D]/10 shadow-[0_6px_20px_rgba(20,33,61,0.08)] transition-transform duration-300 hover:-translate-y-1.5 ${
                  idx % 2 === 0 ? "-rotate-2" : "rotate-2"
                }`}
              >
                <div className="rounded-xl overflow-hidden aspect-[16/10] border border-[#14213D]/8">
                  <CountryVisual country={country} variant="mini" mode="atlas" showCapitalDot />
                </div>
                <div className="mt-2 px-0.5 flex items-center gap-1.5 min-w-0">
                  <FlagBadge iso2={country.iso2} className="w-5 h-3.5" rounded="rounded-[3px]" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#14213D] truncate leading-tight">{country.name}</p>
                    <p className="text-[10px] font-semibold text-[#2563EB] truncate leading-tight">{country.capital}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 3-mode highlights */}
          <div className="flex flex-wrap gap-3 pt-1 text-sm font-semibold text-[#14213D]/80">
            <span className="inline-flex items-center gap-2 bg-white/80 px-3.5 py-2 rounded-xl border border-[#14213D]/10">
              <Layers className="w-4 h-4 text-[#059669]" />
              Flash Cards
            </span>
            <span className="inline-flex items-center gap-2 bg-white/80 px-3.5 py-2 rounded-xl border border-[#14213D]/10">
              <Timer className="w-4 h-4 text-[#E76F51]" />
              60s Timed Run (+1s bonus)
            </span>
            <span className="inline-flex items-center gap-2 bg-white/80 px-3.5 py-2 rounded-xl border border-[#14213D]/10">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
              Untimed Practice
            </span>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-5 animate-pop-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#14213D]/10 shadow-[0_14px_40px_rgba(20,33,61,0.1)]">
            {/* Tabs */}
            <div className="grid grid-cols-2 p-1.5 bg-[#F2ECE0] rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => switchTab("signup")}
                className={`py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
                  tab === "signup"
                    ? "bg-white text-[#14213D] shadow-sm"
                    : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => switchTab("signin")}
                className={`py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
                  tab === "signin"
                    ? "bg-white text-[#14213D] shadow-sm"
                    : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                Sign In
              </button>
            </div>

            <div className="mb-5">
              <h2 className="font-display font-bold text-2xl text-[#14213D]">
                {tab === "signup" ? "Create your player pass" : "Welcome back, explorer"}
              </h2>
              <p className="text-sm text-[#14213D]/62 mt-1">
                {tab === "signup"
                  ? "Sign up to unlock Flash Cards, Timed Run, and Untimed Practice."
                  : "Sign in to continue mastering capitals and beat your best score."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {tab === "signup" && (
                <div>
                  <label htmlFor="qc-name" className="block text-xs font-bold uppercase tracking-wider text-[#14213D]/65 mb-1.5">
                    Display Name
                  </label>
                  <input
                    id="qc-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Carter"
                    autoComplete="name"
                    className="w-full rounded-xl border-2 border-[#14213D]/12 bg-[#FAF8F4] px-4 py-3 text-sm font-medium text-[#14213D] placeholder:text-[#14213D]/35 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                  />
                </div>
              )}

              <div>
                <label htmlFor="qc-email" className="block text-xs font-bold uppercase tracking-wider text-[#14213D]/65 mb-1.5">
                  Email Address
                </label>
                <input
                  id="qc-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border-2 border-[#14213D]/12 bg-[#FAF8F4] px-4 py-3 text-sm font-medium text-[#14213D] placeholder:text-[#14213D]/35 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label htmlFor="qc-password" className="block text-xs font-bold uppercase tracking-wider text-[#14213D]/65 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="qc-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tab === "signup" ? "At least 6 characters" : "Enter your password"}
                    autoComplete={tab === "signup" ? "new-password" : "current-password"}
                    className="w-full rounded-xl border-2 border-[#14213D]/12 bg-[#FAF8F4] pl-4 pr-11 py-3 text-sm font-medium text-[#14213D] placeholder:text-[#14213D]/35 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#14213D]/45 hover:text-[#14213D] p-1"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {tab === "signup" && (
                <div>
                  <label htmlFor="qc-confirm" className="block text-xs font-bold uppercase tracking-wider text-[#14213D]/65 mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="qc-confirm"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    className="w-full rounded-xl border-2 border-[#14213D]/12 bg-[#FAF8F4] px-4 py-3 text-sm font-medium text-[#14213D] placeholder:text-[#14213D]/35 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                  />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#FEE2E2] border border-[#EF4444]/30 px-3.5 py-2.5 text-xs font-semibold text-[#991B1B] animate-shake"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-display font-bold text-base py-3.5 px-5 game-btn game-btn-primary disabled:opacity-60"
              >
                <span>{loading ? "Loading..." : tab === "signup" ? "Create Account & Play" : "Sign In & Play"}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[#14213D]/8 text-center text-xs text-[#14213D]/55">
              {tab === "signup" ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("signin")}
                    className="font-bold text-[#2563EB] hover:underline"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  New to Quiz&amp;Capital?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("signup")}
                    className="font-bold text-[#2563EB] hover:underline"
                  >
                    Create an account
                  </button>
                </>
              )}
              <p className="mt-2 text-[11px] text-[#14213D]/42">
                Accounts &amp; high scores are stored privately in this browser.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
