import { useEffect, useMemo, useState } from "react";
import CgpaView from "./components/CgpaView";
import CoursesView from "./components/CoursesView";
import {
  IconAward,
  IconBook,
  IconCalendar,
  IconDashboard,
  IconGraduationCap,
} from "./components/Icons";
import OverviewView from "./components/OverviewView";
import TimetableView from "./components/TimetableView";
import {
  COURSE_CATALOG,
  INITIAL_CURRENT_COURSES,
  PAST_SEMESTERS,
  STUDENT_PROFILE,
} from "./data/portalData";
import { calculateCumulativeGpa, GRADE_SCALES } from "./utils/gpa";

const STORAGE_KEY = "uniportal_student_state_v1";

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard", icon: IconDashboard },
  { id: "courses", label: "Registered Courses", icon: IconBook },
  { id: "cgpa", label: "CGPA & Transcript", icon: IconAward },
  { id: "timetable", label: "Timetable", icon: IconCalendar },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);
  const [activeTab, setActiveTab] = useState("overview");
  const [currentCourses, setCurrentCourses] = useState(
    saved?.currentCourses ?? INITIAL_CURRENT_COURSES,
  );
  const [scaleKey, setScaleKey] = useState(saved?.scaleKey ?? "4.0");
  const [simulatedGrades, setSimulatedGrades] = useState(
    saved?.simulatedGrades ?? {},
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ currentCourses, scaleKey, simulatedGrades }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [currentCourses, scaleKey, simulatedGrades]);

  const allSemestersForCgpa = useMemo(
    () => [
      ...PAST_SEMESTERS,
      {
        id: STUDENT_PROFILE.currentSemesterId,
        label: "2026/2027 — Fall (Current)",
        shortLabel: "Fall '26",
        courses: currentCourses,
      },
    ],
    [currentCourses],
  );

  const cgpaStats = useMemo(
    () => calculateCumulativeGpa(allSemestersForCgpa, scaleKey, simulatedGrades),
    [allSemestersForCgpa, scaleKey, simulatedGrades],
  );

  function handleAddCourse(course) {
    setCurrentCourses((prev) => {
      if (prev.some((c) => c.code === course.code)) return prev;
      return [...prev, { ...course, status: "Enrolled" }];
    });
  }

  function handleDropCourse(courseCode) {
    setCurrentCourses((prev) => prev.filter((c) => c.code !== courseCode));
    setSimulatedGrades((prev) => {
      if (!(courseCode in prev)) return prev;
      const next = { ...prev };
      delete next[courseCode];
      return next;
    });
  }

  function handleChangeScale(nextScale) {
    setScaleKey(nextScale);
    setSimulatedGrades({});
  }

  function handleChangeSimulatedGrade(courseCode, grade) {
    setSimulatedGrades((prev) => ({ ...prev, [courseCode]: grade }));
  }

  function handleResetDemo() {
    setCurrentCourses(INITIAL_CURRENT_COURSES);
    setScaleKey("4.0");
    setSimulatedGrades({});
    localStorage.removeItem(STORAGE_KEY);
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];
  const maxScale = GRADE_SCALES[scaleKey]?.max ?? 4.0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 p-5 justify-between">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <IconGraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                UniPortal
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Student Academic System
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1" aria-label="Portal Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Student Profile Card */}
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center">
                AR
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {STUDENT_PROFILE.name}
                </p>
                <p className="text-xs text-slate-500 truncate">{STUDENT_PROFILE.studentId}</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs text-slate-600 space-y-1">
              <p className="truncate">{STUDENT_PROFILE.department}</p>
              <p className="font-medium text-slate-800">{STUDENT_PROFILE.level}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800 py-1.5 cursor-pointer"
          >
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="lg:hidden w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <IconGraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900">
                  {activeNav.label}
                </h1>
                <p className="text-xs text-slate-500">
                  2026/2027 Academic Session • Fall Semester
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("cgpa")}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <span>CGPA</span>
                <span className="font-bold">
                  {cgpaStats.cgpa.toFixed(2)}/{maxScale.toFixed(1)}
                </span>
              </button>
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-800">{STUDENT_PROFILE.name}</p>
                <p className="text-[11px] text-slate-500">{STUDENT_PROFILE.studentId}</p>
              </div>
            </div>
          </div>

          {/* Mobile Tabs */}
          <nav
            className="lg:hidden flex items-center gap-1.5 overflow-x-auto pt-3 mt-3 border-t border-slate-100"
            aria-label="Mobile Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Active View */}
        <main className="flex-1 px-4 sm:px-8 py-6">
          <div className="max-w-6xl mx-auto">
            {activeTab === "overview" && (
              <OverviewView
                student={STUDENT_PROFILE}
                currentCourses={currentCourses}
                cgpaStats={cgpaStats}
                scaleKey={scaleKey}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === "courses" && (
              <CoursesView
                student={STUDENT_PROFILE}
                currentCourses={currentCourses}
                pastSemesters={PAST_SEMESTERS}
                catalog={COURSE_CATALOG}
                scaleKey={scaleKey}
                onAddCourse={handleAddCourse}
                onDropCourse={handleDropCourse}
              />
            )}

            {activeTab === "cgpa" && (
              <CgpaView
                student={STUDENT_PROFILE}
                pastSemesters={PAST_SEMESTERS}
                currentCourses={currentCourses}
                scaleKey={scaleKey}
                onChangeScale={handleChangeScale}
                simulatedGrades={simulatedGrades}
                onChangeSimulatedGrade={handleChangeSimulatedGrade}
                onClearSimulation={() => setSimulatedGrades({})}
                cgpaStats={cgpaStats}
              />
            )}

            {activeTab === "timetable" && (
              <TimetableView currentCourses={currentCourses} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
