import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Heart,
  Lightbulb,
  Timer,
  Volume2,
  VolumeX,
  Trophy,
  RotateCcw,
  Layers,
  Flame,
  Check,
  X,
  Map,
  Flag,
} from "lucide-react";
import { CountryVisual, FlagBadge } from "./CountryVisual";
import { getCountriesByRegion, buildQuestionChoices, shuffle } from "../data/countries";
import { playSound } from "../utils/sound";

const MAX_HEARTS = 3;
const MAX_HINTS = 3;
const STARTING_TIME = 60;
const CHOICE_KEYS = ["A", "B", "C", "D"];

function makeDeck(region) {
  return shuffle(getCountriesByRegion(region));
}

export function QuizMode({
  mode, // "timed" | "untimed"
  region,
  stats,
  onSaveRunStats,
  onBack,
  onStudyMissed,
  soundEnabled,
  onToggleSound,
}) {
  const isTimed = mode === "timed";

  const [deck, setDeck] = useState(() => makeDeck(region));
  const [deckPos, setDeckPos] = useState(0);
  const [choices, setChoices] = useState(() => buildQuestionChoices(deck[0]));

  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
  const [timeLeft, setTimeLeft] = useState(STARTING_TIME);
  const [bonusPulseKey, setBonusPulseKey] = useState(0);
  const [lostHeartIndex, setLostHeartIndex] = useState(null);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestRunStreak, setBestRunStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [missedCountries, setMissedCountries] = useState([]);

  const [selectedChoice, setSelectedChoice] = useState(null);
  const [feedback, setFeedback] = useState(null); // "correct" | "wrong" | null
  const [eliminatedChoices, setEliminatedChoices] = useState([]);
  const [activeHintText, setActiveHintText] = useState("");
  const [visualStyle, setVisualStyle] = useState("atlas"); // "atlas" | "flag"

  const [gameOver, setGameOver] = useState(false);
  const [endReason, setEndReason] = useState(""); // "hearts" | "time"
  const [isNewBest, setIsNewBest] = useState(false);

  const advanceTimerRef = useRef(null);
  const hasSavedRef = useRef(false);

  const currentCountry = deck[deckPos % deck.length];

  // Clear pending timeout on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const finishGame = useCallback(
    (reason, finalScore, finalBestStreak, finalTotalCorrect) => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      setEndReason(reason);
      setGameOver(true);
      playSound("finish", soundEnabled);

      if (!hasSavedRef.current) {
        hasSavedRef.current = true;
        const prevBest = isTimed ? stats.bestTimedScore || 0 : stats.bestUntimedScore || 0;
        if (finalScore > prevBest) {
          setIsNewBest(true);
        }
        onSaveRunStats({
          mode,
          score: finalScore,
          bestStreak: finalBestStreak,
          correctCount: finalTotalCorrect,
        });
      }
    },
    [isTimed, mode, onSaveRunStats, soundEnabled, stats.bestTimedScore, stats.bestUntimedScore]
  );

  // Countdown timer for Timed Practice ONLY
  useEffect(() => {
    if (!isTimed || gameOver) return undefined;
    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isTimed, gameOver]);

  // End game when timer hits 0
  useEffect(() => {
    if (isTimed && !gameOver && timeLeft === 0) {
      finishGame("time", score, bestRunStreak, score);
    }
  }, [isTimed, gameOver, timeLeft, finishGame, score, bestRunStreak]);

  const advanceToNext = useCallback(
    (currentDeck, currentPos) => {
      let nextDeck = currentDeck;
      let nextPos = currentPos + 1;
      if (nextPos >= nextDeck.length) {
        nextDeck = makeDeck(region);
        nextPos = 0;
        setDeck(nextDeck);
      }
      setDeckPos(nextPos);
      setChoices(buildQuestionChoices(nextDeck[nextPos]));
      setSelectedChoice(null);
      setFeedback(null);
      setEliminatedChoices([]);
      setActiveHintText("");
    },
    [region]
  );

  const handleAnswer = useCallback(
    (choice) => {
      if (gameOver || feedback || eliminatedChoices.includes(choice)) return;

      const isCorrect = choice === currentCountry.capital;
      setSelectedChoice(choice);
      setAnsweredCount((c) => c + 1);

      if (isCorrect) {
        const nextScore = score + 1;
        const nextStreak = streak + 1;
        const nextBestStreak = Math.max(bestRunStreak, nextStreak);
        setFeedback("correct");
        setScore(nextScore);
        setStreak(nextStreak);
        setBestRunStreak(nextBestStreak);
        playSound("correct", soundEnabled);

        if (isTimed) {
          setTimeLeft((t) => t + 1);
          setBonusPulseKey((k) => k + 1);
        }

        advanceTimerRef.current = window.setTimeout(() => {
          advanceToNext(deck, deckPos);
        }, 720);
      } else {
        const nextHearts = Math.max(0, hearts - 1);
        setFeedback("wrong");
        setHearts(nextHearts);
        setLostHeartIndex(nextHearts);
        setStreak(0);
        setMissedCountries((prev) =>
          prev.some((m) => m.iso2 === currentCountry.iso2) ? prev : [...prev, currentCountry]
        );
        playSound("wrong", soundEnabled);

        window.setTimeout(() => setLostHeartIndex(null), 500);

        advanceTimerRef.current = window.setTimeout(() => {
          if (nextHearts <= 0) {
            finishGame("hearts", score, bestRunStreak, score);
          } else {
            advanceToNext(deck, deckPos);
          }
        }, 1150);
      }
    },
    [
      gameOver,
      feedback,
      eliminatedChoices,
      currentCountry,
      score,
      streak,
      bestRunStreak,
      soundEnabled,
      isTimed,
      hearts,
      advanceToNext,
      deck,
      deckPos,
      finishGame,
    ]
  );

  const handleUseHint = useCallback(() => {
    if (gameOver || feedback || hintsLeft <= 0 || activeHintText) return;

    const wrongOptions = choices.filter((c) => c !== currentCountry.capital);
    const toEliminate = shuffle(wrongOptions).slice(0, 2);

    setHintsLeft((h) => h - 1);
    setEliminatedChoices(toEliminate);
    setActiveHintText(
      `Starts with "${currentCountry.capital[0]}" · ${currentCountry.subregion} — ${currentCountry.hint}`
    );
    playSound("hint", soundEnabled);
  }, [gameOver, feedback, hintsLeft, activeHintText, choices, currentCountry, soundEnabled]);

  // Keyboard shortcuts: 1-4 to pick choice, H for hint
  useEffect(() => {
    if (gameOver) return undefined;
    function onKeyDown(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const key = e.key.toLowerCase();
      if (key === "1" || key === "2" || key === "3" || key === "4") {
        const idx = Number(key) - 1;
        if (choices[idx]) handleAnswer(choices[idx]);
      } else if (key === "h") {
        handleUseHint();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choices, gameOver, handleAnswer, handleUseHint]);

  function handleRestart() {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    const freshDeck = makeDeck(region);
    setDeck(freshDeck);
    setDeckPos(0);
    setChoices(buildQuestionChoices(freshDeck[0]));
    setHearts(MAX_HEARTS);
    setHintsLeft(MAX_HINTS);
    setTimeLeft(STARTING_TIME);
    setBonusPulseKey(0);
    setLostHeartIndex(null);
    setScore(0);
    setStreak(0);
    setBestRunStreak(0);
    setAnsweredCount(0);
    setMissedCountries([]);
    setSelectedChoice(null);
    setFeedback(null);
    setEliminatedChoices([]);
    setActiveHintText("");
    setGameOver(false);
    setEndReason("");
    setIsNewBest(false);
    hasSavedRef.current = false;
  }

  const accuracy = useMemo(() => {
    if (!answeredCount) return 0;
    return Math.round((score / answeredCount) * 100);
  }, [score, answeredCount]);

  // Timer visual urgency styles
  const timerUrgent = isTimed && timeLeft <= 10;
  const timerWarn = isTimed && timeLeft > 10 && timeLeft <= 20;
  const timerProgress = Math.min(100, (timeLeft / STARTING_TIME) * 100);

  if (gameOver) {
    return (
      <div className="min-h-screen atlas-bg flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-9 border-2 border-[#14213D]/10 shadow-[0_18px_48px_rgba(20,33,61,0.12)] animate-pop-in">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#F59E0B]/20 text-[#D97706] mb-4">
              <Trophy className="w-8 h-8" />
            </div>

            {isNewBest && (
              <div className="mb-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981] text-white text-[11px] font-extrabold uppercase tracking-wider px-3 py-1">
                  New Personal Best!
                </span>
              </div>
            )}

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#14213D]">
              {endReason === "time" ? "Time's Up!" : "Out of Hearts!"}
            </h1>
            <p className="text-sm text-[#14213D]/65 mt-1.5">
              {isTimed ? "Timed Run" : "Untimed Practice"} · {region} Region
            </p>
          </div>

          {/* Summary Metrics */}
          <div className="grid grid-cols-3 gap-3 my-7">
            <div className="rounded-2xl bg-[#F7F3EA] border border-[#14213D]/8 p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#14213D]/50">Score</p>
              <p className="font-display font-extrabold text-3xl text-[#2563EB] tabular-nums mt-0.5">{score}</p>
            </div>
            <div className="rounded-2xl bg-[#F7F3EA] border border-[#14213D]/8 p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#14213D]/50">Accuracy</p>
              <p className="font-display font-extrabold text-3xl text-[#059669] tabular-nums mt-0.5">{accuracy}%</p>
            </div>
            <div className="rounded-2xl bg-[#F7F3EA] border border-[#14213D]/8 p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#14213D]/50">Best Streak</p>
              <p className="font-display font-extrabold text-3xl text-[#E76F51] tabular-nums mt-0.5">{bestRunStreak}</p>
            </div>
          </div>

          {/* Missed countries review */}
          {missedCountries.length > 0 && (
            <div className="mb-7">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-[#14213D]/60 mb-3">
                Countries to review ({missedCountries.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {missedCountries.map((c) => (
                  <div
                    key={c.iso2}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FAF8F4] border border-[#14213D]/10"
                  >
                    <div className="w-16 h-10 rounded-lg overflow-hidden border border-[#14213D]/10 shrink-0">
                      <CountryVisual country={c} variant="mini" mode="atlas" showCapitalDot={false} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <FlagBadge iso2={c.iso2} className="w-4 h-3" rounded="rounded-[2px]" />
                        <p className="font-bold text-sm text-[#14213D] truncate">{c.name}</p>
                      </div>
                      <p className="text-xs font-semibold text-[#059669] truncate">Capital: {c.capital}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-display font-bold text-base py-3.5 px-5 game-btn game-btn-primary"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            {missedCountries.length > 0 && (
              <button
                type="button"
                onClick={() => onStudyMissed(missedCountries.map((m) => m.iso2))}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-display font-bold text-base py-3.5 px-5 shadow-[0_4px_0_#065F46] hover:shadow-[0_6px_0_#065F46] active:translate-y-0.5 transition-all"
              >
                <Layers className="w-4 h-4" />
                Study Missed Cards
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F2ECE0] border-2 border-[#14213D]/12 text-[#14213D] font-display font-bold text-base py-3.5 px-5 game-btn"
            >
              Modes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen atlas-bg flex flex-col">
      {/* Compact Sub-header for Back / Sound / Live Score */}
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 hover:bg-white border border-[#14213D]/12 text-xs font-bold text-[#14213D] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Modes
        </button>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#14213D]/10 text-[#14213D] tabular-nums">
            Score: <span className="text-[#2563EB] font-extrabold">{score}</span>
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F59E0B]/20 text-[#92400E] tabular-nums animate-pop-in">
              <Flame className="w-3.5 h-3.5 text-[#E76F51] fill-[#E76F51]" />
              {streak}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"}
            className="p-1.5 rounded-xl bg-white/85 hover:bg-white border border-[#14213D]/12 text-[#14213D]/70 hover:text-[#14213D]"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Centered Quiz Stage */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-8 flex flex-col justify-center">
        {/* TOP ROW: 3 Hearts (left) | Timer (center, Timed Mode only) | 3 Lightbulbs (right) */}
        <div
          className={`grid items-center gap-3 mb-5 ${
            isTimed ? "grid-cols-[1fr_auto_1fr]" : "grid-cols-2"
          }`}
        >
          {/* 3 Hearts */}
          <div
            className="justify-self-start inline-flex items-center gap-1.5 bg-white px-3.5 py-2.5 rounded-2xl border-2 border-[#14213D]/10 shadow-sm"
            aria-label={`${hearts} of ${MAX_HEARTS} hearts remaining`}
          >
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
              const alive = idx < hearts;
              const justLost = lostHeartIndex === idx;
              return (
                <Heart
                  key={idx}
                  className={`w-6 h-6 sm:w-7 sm:h-7 transition-all duration-300 ${
                    alive
                      ? "text-[#E76F51] fill-[#E76F51] drop-shadow-[0_2px_0_rgba(180,60,40,0.2)]"
                      : "text-[#14213D]/18 fill-[#14213D]/10 scale-90"
                  } ${justLost ? "animate-heart-lost" : ""}`}
                />
              );
            })}
          </div>

          {/* Center Timer (ONLY in Timed Practice) */}
          {isTimed && (
            <div className="justify-self-center relative flex flex-col items-center">
              {/* Floating +1s popup on correct answer */}
              {bonusPulseKey > 0 && (
                <span
                  key={bonusPulseKey}
                  className="pointer-events-none absolute -top-2 left-1/2 font-display font-extrabold text-base text-[#059669] bg-[#D1FAE5] border border-[#10B981]/40 px-2 py-0.5 rounded-full shadow-sm animate-bonus-float z-20 whitespace-nowrap"
                >
                  +1s
                </span>
              )}

              <div
                className={`relative flex items-center gap-2 px-5 py-2 rounded-2xl border-2 shadow-sm transition-colors overflow-hidden ${
                  timerUrgent
                    ? "bg-[#FEE2E2] border-[#EF4444] text-[#B91C1C]"
                    : timerWarn
                      ? "bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]"
                      : "bg-white border-[#14213D]/12 text-[#14213D]"
                }`}
                aria-live="polite"
                aria-label={`${timeLeft} seconds left`}
              >
                <Timer className={`w-5 h-5 ${timerUrgent ? "animate-pulse" : ""}`} />
                <span className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums leading-none min-w-[2.2ch] text-center">
                  {timeLeft}
                </span>
                <span className="text-xs font-bold opacity-60 self-end mb-0.5">s</span>
                {/* Subtle progress bar along bottom edge */}
                <div
                  className={`absolute bottom-0 left-0 h-1 transition-all duration-500 ${
                    timerUrgent ? "bg-[#EF4444]" : timerWarn ? "bg-[#F59E0B]" : "bg-[#2563EB]"
                  }`}
                  style={{ width: `${timerProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* 3 Lightbulbs (Hint buttons) */}
          <div
            className="justify-self-end inline-flex items-center gap-1.5 bg-white px-3 py-2 rounded-2xl border-2 border-[#14213D]/10 shadow-sm"
            aria-label={`${hintsLeft} of ${MAX_HINTS} lightbulb hints remaining`}
          >
            {Array.from({ length: MAX_HINTS }).map((_, idx) => {
              const available = idx < hintsLeft;
              const isNextHint = idx === hintsLeft - 1 && !activeHintText && !feedback;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!available || Boolean(activeHintText) || Boolean(feedback)}
                  onClick={handleUseHint}
                  title={available ? (activeHintText ? "Hint already used on this country" : "Use hint (H) — eliminates 2 wrong choices & shows a clue") : "Hint used"}
                  aria-label={available ? "Use lightbulb hint" : "Hint already used"}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all ${
                    available
                      ? `bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/60 text-[#D97706] ${
                          isNextHint ? "animate-hint-pulse" : ""
                        }`
                      : "bg-[#14213D]/5 border border-transparent text-[#14213D]/20 cursor-not-allowed"
                  }`}
                >
                  <Lightbulb className={`w-4 h-4 sm:w-5 sm:h-5 ${available ? "fill-[#FCD34D]" : ""}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Large Picture of the Country */}
        <div
          key={currentCountry.iso2}
          className="bg-white rounded-3xl p-3 sm:p-4 border-2 border-[#14213D]/10 shadow-[0_14px_38px_rgba(20,33,61,0.1)] animate-pop-in"
        >
          <div className="relative w-full aspect-[16/9] max-h-[340px] rounded-2xl overflow-hidden border border-[#14213D]/10">
            <CountryVisual
              country={currentCountry}
              variant="large"
              mode={visualStyle}
              showCapitalDot={visualStyle === "atlas"}
              className="w-full h-full"
            />

            {/* Small subtle visual switcher in top-left corner */}
            <div className="absolute top-3 left-3 inline-flex bg-white/90 backdrop-blur-sm p-1 rounded-xl border border-[#14213D]/10 shadow-sm">
              <button
                type="button"
                onClick={() => setVisualStyle("atlas")}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  visualStyle === "atlas" ? "bg-[#14213D] text-white" : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                <Map className="w-3 h-3" />
                Map
              </button>
              <button
                type="button"
                onClick={() => setVisualStyle("flag")}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  visualStyle === "flag" ? "bg-[#14213D] text-white" : "text-[#14213D]/60 hover:text-[#14213D]"
                }`}
              >
                <Flag className="w-3 h-3" />
                Flag
              </button>
            </div>
          </div>

          {/* Name of the Country RIGHT BELOW the picture */}
          <div className="text-center pt-4 pb-2 px-2">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#14213D] tracking-tight leading-tight">
              {currentCountry.name}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-[#14213D]/55 mt-1">
              What is the capital city?
            </p>
          </div>
        </div>

        {/* Hint Banner (appears when lightbulb is clicked) */}
        {activeHintText && (
          <div className="mt-4 flex items-start gap-2.5 bg-[#FEF3C7] border-2 border-[#F59E0B]/60 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#78350F] animate-pop-in">
            <Lightbulb className="w-4 h-4 text-[#D97706] fill-[#FCD34D] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#92400E]">Hint:</strong> {activeHintText}
            </span>
          </div>
        )}

        {/* 2x2 Grid of Capital Choices RIGHT BELOW the country name */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-4 sm:mt-5">
          {choices.map((choice, idx) => {
            const isCorrectChoice = choice === currentCountry.capital;
            const isSelected = selectedChoice === choice;
            const isEliminated = eliminatedChoices.includes(choice);

            let stateClass =
              "bg-white border-[#14213D]/12 text-[#14213D] hover:border-[#2563EB] hover:bg-[#EFF6FF] game-btn";

            if (feedback) {
              if (isCorrectChoice) {
                stateClass =
                  "bg-[#10B981] border-[#059669] text-white shadow-[0_4px_0_#065F46]";
              } else if (isSelected) {
                stateClass =
                  "bg-[#EF4444] border-[#DC2626] text-white shadow-[0_4px_0_#991B1B] animate-shake";
              } else {
                stateClass =
                  "bg-white/60 border-[#14213D]/8 text-[#14213D]/35";
              }
            } else if (isEliminated) {
              stateClass =
                "bg-[#F2ECE0]/70 border-dashed border-[#14213D]/15 text-[#14213D]/28 line-through cursor-not-allowed";
            }

            return (
              <button
                key={choice}
                type="button"
                disabled={Boolean(feedback) || isEliminated}
                onClick={() => handleAnswer(choice)}
                className={`relative min-h-[68px] sm:min-h-[78px] rounded-2xl border-2 px-3 sm:px-5 py-3.5 flex items-center justify-center text-center transition-all ${stateClass}`}
              >
                <span
                  className={`hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-extrabold absolute left-3 top-1/2 -translate-y-1/2 ${
                    feedback && (isCorrectChoice || isSelected)
                      ? "bg-white/25 text-white"
                      : "bg-[#F7F3EA] text-[#14213D]/50"
                  }`}
                >
                  {CHOICE_KEYS[idx]}
                </span>
                <span className="font-display font-bold text-base sm:text-lg leading-snug px-1 sm:px-6">
                  {choice}
                </span>
                {feedback && isCorrectChoice && (
                  <Check className="w-5 h-5 text-white absolute right-3 top-1/2 -translate-y-1/2 hidden sm:block" strokeWidth={3} />
                )}
                {feedback && isSelected && !isCorrectChoice && (
                  <X className="w-5 h-5 text-white absolute right-3 top-1/2 -translate-y-1/2 hidden sm:block" strokeWidth={3} />
                )}
              </button>
            );
          })}
        </div>

        {/* Subtle keyboard shortcut tip */}
        <p className="text-center text-[11px] font-semibold text-[#14213D]/42 mt-4 hidden sm:block">
          Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#14213D]/15">1</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-white border border-[#14213D]/15">4</kbd> to answer or <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#14213D]/15">H</kbd> for a lightbulb hint
        </p>
      </main>
    </div>
  );
}
