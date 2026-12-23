import { useState } from "react";
import { COURSE_COLORS } from "../data/portalData";
import { findScheduleConflicts, formatHour, getGradeInfo } from "../utils/gpa";
import { IconClock, IconMapPin, IconPlus, IconSearch } from "./Icons";

export default function CoursesView({
  student,
  currentCourses,
  pastSemesters,
  catalog,
  scaleKey,
  onAddCourse,
  onDropCourse,
}) {
  const [selectedSemId, setSelectedSemId] = useState(student.currentSemesterId);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCatalog, setShowCatalog] = useState(false);
  const [expandedCode, setExpandedCode] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const isCurrentSem = selectedSemId === student.currentSemesterId;
  const activePastSem = pastSemesters.find((s) => s.id === selectedSemId);
  const displayedCourses = isCurrentSem ? currentCourses : activePastSem?.courses ?? [];

  const currentCredits = currentCourses.reduce((sum, c) => sum + c.credits, 0);
  const displayedCredits = displayedCourses.reduce((sum, c) => sum + c.credits, 0);

  const filteredCourses = displayedCourses.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.lecturer.toLowerCase().includes(q)
    );
  });

  const registeredCodes = new Set(currentCourses.map((c) => c.code));
  const availableCatalog = catalog.filter((c) => !registeredCodes.has(c.code));

  function handleRegister(course) {
    const conflicts = findScheduleConflicts(course, currentCourses);
    if (conflicts.length > 0) {
      setFeedback({
        type: "error",
        message: `Cannot register ${course.code}: conflicts with ${conflicts[0].withCode} on ${conflicts[0].day} (${conflicts[0].time}).`,
      });
      return;
    }
    if (currentCredits + course.credits > student.maxCredits) {
      setFeedback({
        type: "error",
        message: `Cannot register ${course.code}: exceeds ${student.maxCredits}-credit semester limit.`,
      });
      return;
    }
    onAddCourse(course);
    setFeedback({
      type: "success",
      message: `${course.code} (${course.title}) has been added to your registered courses and timetable.`,
    });
  }

  function handleDrop(course) {
    onDropCourse(course.code);
    setFeedback({
      type: "info",
      message: `${course.code} was dropped from your Fall 2026/2027 registration.`,
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Registered Courses</h2>
            <p className="text-xs text-slate-500">
              Inspect enrolled courses, view schedules, or add/drop courses for the active term.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Select semester"
              value={selectedSemId}
              onChange={(e) => {
                setSelectedSemId(e.target.value);
                setFeedback(null);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value={student.currentSemesterId}>
                2026/2027 — Fall (Current)
              </option>
              {[...pastSemesters].reverse().map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {sem.label}
                </option>
              ))}
            </select>

            {isCurrentSem && (
              <button
                type="button"
                onClick={() => setShowCatalog((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <IconPlus className="w-4 h-4" />
                {showCatalog ? "Hide Course Catalog" : "Add Course"}
              </button>
            )}
          </div>
        </div>

        {/* Search + Credit Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <IconSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by course code, title, or lecturer..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{filteredCourses.length}</strong> course
              {filteredCourses.length === 1 ? "" : "s"}
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Total Load:{" "}
              <strong className="text-slate-900">
                {displayedCredits}
                {isCurrentSem ? ` / ${student.maxCredits}` : ""} credits
              </strong>
            </span>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center justify-between ${
              feedback.type === "error"
                ? "bg-rose-50 text-rose-800 border-rose-200"
                : feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-sky-50 text-sky-800 border-sky-200"
            }`}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline ml-4 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Add / Course Registration Catalog */}
      {isCurrentSem && showCatalog && (
        <section className="bg-indigo-50/60 rounded-2xl border border-indigo-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Available Electives & Core Catalog (Fall 2026/2027)
              </h3>
              <p className="text-xs text-slate-600">
                Timetable clashes and maximum credit limits are checked automatically before enrollment.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white text-indigo-700 border border-indigo-200">
              {student.maxCredits - currentCredits} credits remaining
            </span>
          </div>

          {availableCatalog.length === 0 ? (
            <p className="text-sm text-slate-600 bg-white rounded-xl p-4 border border-indigo-100">
              You have registered for all available catalog courses this semester.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableCatalog.map((course) => {
                const conflicts = findScheduleConflicts(course, currentCourses);
                const overLimit = currentCredits + course.credits > student.maxCredits;
                const blocked = conflicts.length > 0 || overLimit;

                return (
                  <div
                    key={course.code}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          {course.code} • {course.credits} Units
                        </span>
                        <span className="text-xs text-slate-500">{course.department}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-2">{course.title}</h4>
                      <p className="text-xs text-slate-600 mt-1">{course.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-slate-600">
                        {course.sessions.map((s, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md"
                          >
                            <IconClock className="w-3 h-3" />
                            {s.day} {formatHour(s.startHour)}–{formatHour(s.endHour)} ({s.room})
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      {conflicts.length > 0 ? (
                        <span className="text-xs font-medium text-rose-600">
                          Clashes with {conflicts[0].withCode} ({conflicts[0].day})
                        </span>
                      ) : overLimit ? (
                        <span className="text-xs font-medium text-amber-700">
                          Exceeds {student.maxCredits} unit cap
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-700 font-medium">
                          No schedule conflict
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRegister(course)}
                        disabled={blocked}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          blocked
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : "bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                        }`}
                      >
                        Register
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Course List */}
      {filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No courses match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => {
            const palette = COURSE_COLORS[course.color] ?? COURSE_COLORS.indigo;
            const isExpanded = expandedCode === course.code;
            const gradeInfo =
              course.score !== null && course.score !== undefined
                ? getGradeInfo(course.score, scaleKey)
                : null;

            return (
              <article
                key={course.code}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${palette.badge}`}>
                        {course.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                        {course.credits} Credits
                      </span>
                    </div>
                    {gradeInfo ? (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Grade: {gradeInfo.grade} ({course.score}%)
                      </span>
                    ) : (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {course.status}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mt-3">{course.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Instructor: {course.lecturer}</p>

                  {isCurrentSem && course.sessions && (
                    <div className="mt-3 space-y-1.5">
                      {course.sessions.map((s, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5"
                        >
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                            <IconClock className="w-3.5 h-3.5 text-slate-400" />
                            {s.day} • {formatHour(s.startHour)}–{formatHour(s.endHour)} ({s.type})
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <IconMapPin className="w-3.5 h-3.5 text-slate-400" />
                            {s.room}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isExpanded && course.description && (
                    <p className="mt-3 text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100">
                      {course.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  {isCurrentSem ? (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-600">
                          Attendance: <strong className="text-slate-900">{course.attendance}%</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedCode(isExpanded ? null : course.code)}
                          className="text-indigo-600 font-semibold hover:text-indigo-700 cursor-pointer"
                        >
                          {isExpanded ? "Hide Details" : "Syllabus Info"}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDrop(course)}
                        className="text-rose-600 font-semibold hover:text-rose-700 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        Drop Course
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-500">Completed • {activePastSem?.label}</span>
                      <span className="font-semibold text-slate-800">
                        {gradeInfo ? `${gradeInfo.points.toFixed(1)} pts` : ""}
                      </span>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
