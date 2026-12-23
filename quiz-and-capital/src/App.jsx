import { useCallback, useState } from "react";
import { AuthLanding } from "./components/AuthLanding";
import { ModeHub } from "./components/ModeHub";
import { FlashCardsMode } from "./components/FlashCardsMode";
import { QuizMode } from "./components/QuizMode";
import {
  clearSession,
  getSessionUser,
  getUserStats,
  updateUserStats,
} from "./utils/storage";

export default function App() {
  const [user, setUser] = useState(() => getSessionUser());
  const [stats, setStats] = useState(() => (user ? getUserStats(user.id) : null));
  const [region, setRegion] = useState("All");
  const [view, setView] = useState("hub"); // "hub" | "flashcards" | "timed" | "untimed"
  const [focusMissed, setFocusMissed] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleAuthenticated = useCallback((sessionUser) => {
    setUser(sessionUser);
    setStats(getUserStats(sessionUser.id));
    setView("hub");
    setFocusMissed(null);
  }, []);

  const handleSignOut = useCallback(() => {
    clearSession();
    setUser(null);
    setStats(null);
    setView("hub");
    setFocusMissed(null);
  }, []);

  const handleToggleMastered = useCallback(
    (iso2) => {
      if (!user) return;
      const updated = updateUserStats(user.id, (prev) => {
        const list = prev.masteredIso2 || [];
        const exists = list.includes(iso2);
        return {
          ...prev,
          masteredIso2: exists ? list.filter((c) => c !== iso2) : [...list, iso2],
        };
      });
      setStats(updated);
    },
    [user]
  );

  const handleSaveRunStats = useCallback(
    ({ mode, score, bestStreak, correctCount }) => {
      if (!user) return;
      const updated = updateUserStats(user.id, (prev) => ({
        ...prev,
        bestTimedScore:
          mode === "timed" ? Math.max(prev.bestTimedScore || 0, score) : prev.bestTimedScore || 0,
        bestUntimedScore:
          mode === "untimed"
            ? Math.max(prev.bestUntimedScore || 0, score)
            : prev.bestUntimedScore || 0,
        bestStreak: Math.max(prev.bestStreak || 0, bestStreak),
        totalCorrect: (prev.totalCorrect || 0) + correctCount,
      }));
      setStats(updated);
    },
    [user]
  );

  const handleSelectMode = useCallback((nextMode) => {
    setFocusMissed(null);
    setView(nextMode);
  }, []);

  const handleStartQuizFromFlashcards = useCallback((quizMode, chosenRegion) => {
    setRegion(chosenRegion);
    setFocusMissed(null);
    setView(quizMode);
  }, []);

  const handleStudyMissed = useCallback((isoList) => {
    setFocusMissed(isoList);
    setView("flashcards");
  }, []);

  // Auth gate — must sign up or sign in before accessing modes
  if (!user || !stats) {
    return <AuthLanding onAuthenticated={handleAuthenticated} />;
  }

  if (view === "flashcards") {
    return (
      <FlashCardsMode
        initialRegion={region}
        masteredIso2={stats.masteredIso2 || []}
        onToggleMastered={handleToggleMastered}
        onBack={() => {
          setFocusMissed(null);
          setView("hub");
        }}
        onStartQuiz={handleStartQuizFromFlashcards}
        soundEnabled={soundEnabled}
        focusIsoList={focusMissed}
      />
    );
  }

  if (view === "timed" || view === "untimed") {
    return (
      <QuizMode
        key={`${view}_${region}`}
        mode={view}
        region={region}
        stats={stats}
        onSaveRunStats={handleSaveRunStats}
        onBack={() => setView("hub")}
        onStudyMissed={handleStudyMissed}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
      />
    );
  }

  return (
    <ModeHub
      user={user}
      stats={stats}
      region={region}
      onRegionChange={setRegion}
      onSelectMode={handleSelectMode}
      onSignOut={handleSignOut}
    />
  );
}
