import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  LayoutGrid,
  Layers,
  MapPin,
  Star,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCw,
  Map,
  Flag,
} from "lucide-react";
import { Logo } from "./Logo";
import { CountryVisual, FlagBadge, getRegionBadgeClass } from "./CountryVisual";
import { REGIONS, getCountriesByRegion, shuffle } from "../data/countries";
import { playSound } from "../utils/sound";

export function FlashCardsMode({
  initialRegion,
  masteredIso2,
  onToggleMastered,
  onBack,
  onStartQuiz,
  soundEnabled,
  focusIsoList = null,
}) {
  const [region, setRegion] = useState(initialRegion || "All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "deck"
  const [visualStyle, setVisualStyle] = useState("atlas"); // "atlas" | "flag"
  const [hideCapitals, setHideCapitals] = useState(false);
  const [revealedSet, setRevealedSet] = useState(() => new Set());
  const [onlyFocus, setOnlyFocus] = useState(Boolean(focusIsoList && focusIsoList.length > 0));
  const [deckOrder, setDeckOrder] = useState(null);
  const [deckIndex, setDeckIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const filteredCountries = useMemo(() => {
    const base = onlyFocus && focusIsoList?.length
      ? getCountriesByRegion("All").filter((c) => focusIsoList.includes(c.iso2))
      : getCountriesByRegion(region);

    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );
  }, [region, search, onlyFocus, focusIsoList]);

  const deckCards = useMemo(() => {
    if (!deckOrder) return filteredCountries;
    const byId = new Map(filteredCountries.map((c) => [c.iso2, c]));
    const ordered = deckOrder.map((id) => byId.get(id)).filter(Boolean);
    const missing = filteredCountries.filter((c) => !deckOrder.includes(c.iso2));
    return [...ordered, ...missing];
  }, [deckOrder, filteredCountries]);

  const safeIndex = deckCards.length ? deckIndex % deckCards.length : 0;
  const activeCard = deckCards[safeIndex] || null;
  const masteredSet = useMemo(() => new Set(masteredIso2), [masteredIso2]);

  function togglePeek(iso2) {
    if (!hideCapitals) return;
    playSound("flip", soundEnabled);
    setRevealedSet((prev) => {
      const next = new Set(prev);
      if (next.has(iso2)) next.delete(iso2);
      else next.add(iso2);
      return next;
    });
  }

  function handleShuffleDeck() {
    setDeckOrder(shuffle(filteredCountries.map((c) => c.iso2)));
    setDeckIndex(0);
    setIsFlipped(false);
    playSound("flip", soundEnabled);
  }

  function handleStepDeck(delta) {
    if (!deckCards.length) return;
    setIsFlipped(false);
    setDeckIndex((prev) => (prev + delta + deckCards.length) % deckCards.length);
  }

  return (
    <div className="min-h-screen atlas-bg flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F3EA]/90 backdrop-blur-md border-b border-[#14213D]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#14213D]/12 text-xs sm:text-sm font-bold text-[#14213D] hover:bg-[#F2ECE0] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Modes</span>
            </button>
            <Logo size="sm" />
          </div>

          <div className="flex items-center gap-2">
            {/* Visual toggle */}
            <div className="inline-flex bg-white p-1 rounded-xl border border-[#14213D]/12">
              <button
                type="button"
                onClick={() => setVisualStyle("atlas")}
                title="Show Map + Flag"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  visualStyle === "atlas" ? "bg-[#14213D] text-white" : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Map</span>
              </button>
              <button
                type="button"
                onClick={() => setVisualStyle("flag")}
                title="Show Flag"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  visualStyle === "flag" ? "bg-[#14213D] text-white" : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Flag</span>
              </button>
            </div>

            {/* Grid / Flip Deck toggle */}
            <div className="inline-flex bg-white p-1 rounded-xl border border-[#14213D]/12">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === "grid" ? "bg-[#059669] text-white" : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">All Cards</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("deck");
                  setIsFlipped(false);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === "deck" ? "bg-[#059669] text-white" : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Flip Deck</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Heading + Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#059669] mb-1">
              Flash Card Practice
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#14213D]">
              {onlyFocus ? "Review Missed Countries" : "Countries & Capitals Deck"}
            </h1>
            <p className="text-sm text-[#14213D]/65 mt-1">
              {filteredCountries.length} cards shown ·{" "}
              <span className="font-semibold text-[#059669]">{masteredSet.size} mastered</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {viewMode === "grid" && (
              <button
                type="button"
                onClick={() => {
                  setHideCapitals((v) => !v);
                  setRevealedSet(new Set());
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  hideCapitals
                    ? "bg-[#F59E0B] text-[#14213D] border-[#D97706]"
                    : "bg-white text-[#14213D]/75 border-[#14213D]/12 hover:bg-[#F2ECE0]"
                }`}
              >
                {hideCapitals ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hideCapitals ? "Show All Capitals" : "Hide Capitals to Test"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onStartQuiz("timed", region)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E76F51] hover:bg-[#D95A3B] text-white text-xs font-bold shadow-[0_3px_0_#9A3412] transition-all active:translate-y-0.5"
            >
              Test in Timed Run
            </button>
          </div>
        </div>

        {/* Search + Region Filter Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-7">
          <div className="flex flex-wrap items-center gap-1.5">
            {focusIsoList && focusIsoList.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setOnlyFocus((v) => !v);
                  setDeckIndex(0);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  onlyFocus
                    ? "bg-[#E76F51] text-white border-[#E76F51]"
                    : "bg-white text-[#14213D]/70 border-[#14213D]/12 hover:bg-[#F2ECE0]"
                }`}
              >
                Missed ({focusIsoList.length})
              </button>
            )}
            {REGIONS.map((r) => {
              const active = !onlyFocus && region === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setOnlyFocus(false);
                    setRegion(r);
                    setDeckIndex(0);
                    setIsFlipped(false);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? "bg-[#14213D] text-white border-[#14213D]"
                      : "bg-white text-[#14213D]/70 border-[#14213D]/12 hover:bg-[#F2ECE0]"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#14213D]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setDeckIndex(0);
              }}
              placeholder="Search country or capital..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#14213D]/12 text-sm font-medium text-[#14213D] placeholder:text-[#14213D]/40 focus:outline-none focus:border-[#059669]"
            />
          </div>
        </div>

        {/* Empty State */}
        {filteredCountries.length === 0 && (
          <div className="bg-white rounded-3xl border-2 border-dashed border-[#14213D]/15 p-12 text-center">
            <p className="font-display font-bold text-xl text-[#14213D]">No matching countries found</p>
            <p className="text-sm text-[#14213D]/60 mt-1">Try clearing your search or picking another region.</p>
          </div>
        )}

        {/* GRID VIEW (Default: bunch of cards showing country, capital & picture!) */}
        {viewMode === "grid" && filteredCountries.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCountries.map((country) => {
              const isMastered = masteredSet.has(country.iso2);
              const isHidden = hideCapitals && !revealedSet.has(country.iso2);
              return (
                <article
                  key={country.iso2}
                  onClick={() => togglePeek(country.iso2)}
                  className={`group bg-white rounded-2xl overflow-hidden border-2 transition-all duration-200 hover:-translate-y-1 flex flex-col ${
                    hideCapitals ? "cursor-pointer" : ""
                  } ${
                    isMastered
                      ? "border-[#10B981]/50 shadow-[0_8px_22px_rgba(16,185,129,0.12)]"
                      : "border-[#14213D]/10 shadow-[0_8px_22px_rgba(20,33,61,0.07)]"
                  }`}
                >
                  {/* Country Picture */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#14213D]/8">
                    <CountryVisual
                      country={country}
                      variant="card"
                      mode={visualStyle}
                      showCapitalDot={visualStyle === "atlas"}
                      className="w-full h-full"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm bg-white/90 ${getRegionBadgeClass(
                        country.region
                      )}`}
                    >
                      {country.region}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleMastered(country.iso2);
                      }}
                      title={isMastered ? "Unmark mastered" : "Mark as mastered"}
                      aria-label={isMastered ? `Unmark ${country.name} as mastered` : `Mark ${country.name} as mastered`}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition-all ${
                        isMastered
                          ? "bg-[#10B981] border-[#059669] text-white"
                          : "bg-white/90 border-[#14213D]/10 text-[#14213D]/40 hover:text-[#F59E0B]"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isMastered ? "fill-white" : ""}`} />
                    </button>
                  </div>

                  {/* Country & Capital Info */}
                  <div className="p-4 flex flex-col gap-2.5 flex-1 justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {visualStyle === "flag" ? null : (
                        <FlagBadge iso2={country.iso2} className="w-7 h-5" rounded="rounded" />
                      )}
                      <h2 className="font-display font-bold text-lg text-[#14213D] leading-tight truncate">
                        {country.name}
                      </h2>
                    </div>

                    <div
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 border transition-colors ${
                        isHidden
                          ? "bg-[#F59E0B]/15 border-[#F59E0B]/40 border-dashed text-[#92400E]"
                          : "bg-[#F7F3EA] border-[#14213D]/8 text-[#14213D]"
                      }`}
                    >
                      <MapPin className={`w-4 h-4 shrink-0 ${isHidden ? "text-[#D97706]" : "text-[#2563EB]"}`} />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#14213D]/45 leading-none mb-0.5">
                          Capital
                        </span>
                        <span className="block font-display font-bold text-sm leading-tight truncate">
                          {isHidden ? "Click to reveal" : country.capital}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* FLIP DECK VIEW (Bonus focused study mode) */}
        {viewMode === "deck" && activeCard && (
          <div className="max-w-xl mx-auto flex flex-col items-center pt-2">
            <div className="w-full flex items-center justify-between mb-3 text-xs font-bold text-[#14213D]/60">
              <span>
                Card {safeIndex + 1} of {deckCards.length}
              </span>
              <button
                type="button"
                onClick={handleShuffleDeck}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#14213D]/12 hover:bg-[#F2ECE0] text-[#14213D]"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Shuffle Deck
              </button>
            </div>

            <div className="w-full perspective-1200">
              <div
                onClick={() => {
                  setIsFlipped((v) => !v);
                  playSound("flip", soundEnabled);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setIsFlipped((v) => !v);
                    playSound("flip", soundEnabled);
                  }
                }}
                className={`relative w-full min-h-[410px] cursor-pointer transition-transform duration-500 transform-style-3d ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* Front Face */}
                <div className="absolute inset-0 backface-hidden bg-white rounded-3xl border-2 border-[#14213D]/12 shadow-[0_14px_38px_rgba(20,33,61,0.1)] p-5 flex flex-col">
                  <div className="relative flex-1 rounded-2xl overflow-hidden border border-[#14213D]/10 min-h-[240px]">
                    <CountryVisual
                      country={activeCard}
                      variant="large"
                      mode={visualStyle}
                      showCapitalDot={visualStyle === "atlas"}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="pt-5 pb-1 text-center">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#14213D]/45">
                      {activeCard.region} · {activeCard.subregion}
                    </span>
                    <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#14213D] mt-1">
                      {activeCard.name}
                    </h2>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] mt-3">
                      <RotateCw className="w-3.5 h-3.5" />
                      Tap card to flip for capital
                    </p>
                  </div>
                </div>

                {/* Back Face */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#14213D] text-white rounded-3xl border-2 border-[#14213D] shadow-[0_14px_38px_rgba(20,33,61,0.2)] p-7 flex flex-col items-center justify-center text-center">
                  <FlagBadge iso2={activeCard.iso2} className="w-20 h-14 mb-5" rounded="rounded-xl" />
                  <p className="text-xs font-bold uppercase tracking-widest text-[#FCD34D]">
                    Capital of {activeCard.name}
                  </p>
                  <h2 className="font-display font-extrabold text-4xl sm:text-5xl text-white mt-2">
                    {activeCard.capital}
                  </h2>
                  <p className="text-sm text-white/75 mt-5 max-w-md leading-relaxed">
                    {activeCard.hint}
                  </p>
                  <p className="text-xs font-bold text-white/50 mt-6 inline-flex items-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5" />
                    Tap to flip back
                  </p>
                </div>
              </div>
            </div>

            {/* Deck Controls */}
            <div className="w-full flex items-center justify-between gap-3 mt-6">
              <button
                type="button"
                onClick={() => handleStepDeck(-1)}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-white border-2 border-[#14213D]/12 font-display font-bold text-sm text-[#14213D] game-btn"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>

              <button
                type="button"
                onClick={() => onToggleMastered(activeCard.iso2)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl border-2 font-display font-bold text-sm transition-all ${
                  masteredSet.has(activeCard.iso2)
                    ? "bg-[#10B981] border-[#059669] text-white"
                    : "bg-white border-[#14213D]/12 text-[#14213D] hover:border-[#F59E0B]"
                }`}
              >
                <Star className={`w-4 h-4 ${masteredSet.has(activeCard.iso2) ? "fill-white" : ""}`} />
                {masteredSet.has(activeCard.iso2) ? "Mastered" : "Mark Mastered"}
              </button>

              <button
                type="button"
                onClick={() => handleStepDeck(1)}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-[#059669] border-2 border-[#047857] text-white font-display font-bold text-sm shadow-[0_4px_0_#065F46] hover:shadow-[0_6px_0_#065F46] active:translate-y-0.5 transition-all"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
