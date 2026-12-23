import { Layers, Timer, Infinity as InfinityIcon, Trophy, Flame, Star, LogOut, ArrowRight, Heart, Lightbulb } from "lucide-react";
import { Logo } from "./Logo";
import { REGIONS, getCountriesByRegion } from "../data/countries";

export function ModeHub({ user, stats, region, onRegionChange, onSelectMode, onSignOut }) {
  const count = getCountriesByRegion(region).length;

  const modes = [
    {
      id: "flashcards",
      title: "Flash Cards",
      subtitle: "Browse visual cards showing every country, its map & flag, and its capital.",
      icon: Layers,
      accentBg: "bg-[#10B981]/14",
      accentText: "text-[#059669]",
      btnBg: "bg-[#059669] hover:bg-[#047857]",
      btnShadow: "shadow-[0_4px_0_#065F46] hover:shadow-[0_6px_0_#065F46] active:shadow-[0_1px_0_#065F46]",
      cta: "Open Deck",
      chips: [`${count} Cards`, "Grid + Flip View"],
      statLabel: "Mastered",
      statValue: `${stats.masteredIso2?.length || 0}`,
    },
    {
      id: "timed",
      title: "Timed Run",
      subtitle: "Race a 60-second clock! Get +1s for every right answer. 3 hearts, 3 hints.",
      icon: Timer,
      accentBg: "bg-[#E76F51]/16",
      accentText: "text-[#D95335]",
      btnBg: "bg-[#E76F51] hover:bg-[#D95A3B]",
      btnShadow: "shadow-[0_4px_0_#9A3412] hover:shadow-[0_6px_0_#9A3412] active:shadow-[0_1px_0_#9A3412]",
      cta: "Start 60s Run",
      featured: true,
      chips: ["60s Timer", "+1s / Right", "3 Hearts • 3 Hints"],
      statLabel: "Best Score",
      statValue: `${stats.bestTimedScore || 0}`,
    },
    {
      id: "untimed",
      title: "Untimed Practice",
      subtitle: "No clock, zero rush. Keep going with 3 hearts, 3 hints, and 2×2 choices.",
      icon: InfinityIcon,
      accentBg: "bg-[#2563EB]/14",
      accentText: "text-[#2563EB]",
      btnBg: "bg-[#2563EB] hover:bg-[#1D4ED8]",
      btnShadow: "shadow-[0_4px_0_#1E40AF] hover:shadow-[0_6px_0_#1E40AF] active:shadow-[0_1px_0_#1E40AF]",
      cta: "Practice Now",
      chips: ["No Timer", "3 Hearts • 3 Hints"],
      statLabel: "Best Run",
      statValue: `${stats.bestUntimedScore || 0}`,
    },
  ];

  return (
    <div className="min-h-screen atlas-bg flex flex-col">
      {/* Top Navbar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex items-center justify-between gap-4">
        <Logo size="md" />
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-white px-3.5 py-2 rounded-full border border-[#14213D]/10 shadow-sm">
            <span className="w-7 h-7 rounded-full bg-[#2563EB] text-white font-display font-bold text-xs flex items-center justify-center uppercase">
              {user.name.slice(0, 1)}
            </span>
            <span className="text-sm font-bold text-[#14213D] max-w-[140px] truncate">{user.name}</span>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#FEE2E2] text-[#14213D]/75 hover:text-[#B91C1C] border border-[#14213D]/12 text-xs font-bold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 flex flex-col justify-center">
        {/* Welcome Banner */}
        <div className="text-center max-w-2xl mx-auto mb-8 animate-pop-in">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] mb-2">
            Ready to play, {user.name}?
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#14213D] tracking-tight">
            Choose your mode
          </h1>
          <p className="text-sm sm:text-base text-[#14213D]/68 mt-3">
            Pick a region below or challenge yourself across the entire globe.
          </p>

          {/* Compact stats bar */}
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full border border-[#14213D]/10 text-xs font-bold text-[#14213D]">
              <Trophy className="w-3.5 h-3.5 text-[#F59E0B]" />
              Best Timed: {stats.bestTimedScore || 0}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full border border-[#14213D]/10 text-xs font-bold text-[#14213D]">
              <Flame className="w-3.5 h-3.5 text-[#E76F51]" />
              Best Streak: {stats.bestStreak || 0}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full border border-[#14213D]/10 text-xs font-bold text-[#14213D]">
              <Star className="w-3.5 h-3.5 text-[#10B981]" />
              Mastered: {stats.masteredIso2?.length || 0}
            </span>
          </div>
        </div>

        {/* Region Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {REGIONS.map((r) => {
            const active = region === r;
            const rCount = getCountriesByRegion(r).length;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onRegionChange(r)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                  active
                    ? "bg-[#14213D] text-white border-[#14213D] shadow-[0_3px_0_#09101F]"
                    : "bg-white/85 text-[#14213D]/72 border-[#14213D]/12 hover:bg-white hover:text-[#14213D]"
                }`}
              >
                {r} <span className={active ? "text-white/65" : "text-[#14213D]/40"}>({rCount})</span>
              </button>
            );
          })}
        </div>

        {/* 3 Mode Cards */}
        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <article
                key={m.id}
                onClick={() => onSelectMode(m.id)}
                className={`group relative bg-white rounded-3xl p-6 sm:p-7 border-2 flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1.5 animate-pop-in ${
                  m.featured
                    ? "border-[#E76F51]/45 shadow-[0_14px_34px_rgba(231,111,81,0.16)]"
                    : "border-[#14213D]/10 shadow-[0_10px_28px_rgba(20,33,61,0.08)]"
                }`}
              >
                {m.featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#F59E0B] text-[#14213D] font-display font-extrabold text-[11px] uppercase tracking-wider px-3.5 py-1 rounded-full shadow-sm">
                    Most Popular
                  </span>
                )}

                <div className="flex items-start justify-between mb-5">
                  <div className={`w-14 h-14 rounded-2xl ${m.accentBg} ${m.accentText} flex items-center justify-center transition-transform group-hover:scale-105 group-hover:-rotate-3`}>
                    <Icon className="w-7 h-7" strokeWidth={2.3} />
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#14213D]/45">{m.statLabel}</p>
                    <p className="font-display font-extrabold text-2xl text-[#14213D] tabular-nums leading-tight">
                      {m.statValue}
                    </p>
                  </div>
                </div>

                <h2 className="font-display font-extrabold text-2xl text-[#14213D] mb-2">{m.title}</h2>
                <p className="text-sm text-[#14213D]/68 leading-relaxed mb-5 flex-1">{m.subtitle}</p>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {m.chips.map((chip) => (
                    <span
                      key={chip}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F7F3EA] text-[#14213D]/75 border border-[#14213D]/8"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectMode(m.id);
                  }}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl text-white font-display font-bold text-base py-3.5 px-5 transition-all active:translate-y-0.5 ${m.btnBg} ${m.btnShadow}`}
                >
                  <span>{m.cta}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </article>
            );
          })}
        </div>

        {/* Tiny friendly rules hint */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-[#14213D]/55">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-[#E76F51] fill-[#E76F51]" />
            3 Hearts per quiz run
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-[#F59E0B] fill-[#FCD34D]" />
            3 Lightbulb hints to eliminate wrong choices &amp; reveal a clue
          </span>
        </div>
      </main>
    </div>
  );
}
