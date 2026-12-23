import {
  calculateSemesterGpa,
  getAcademicStanding,
  getGradeInfo,
  GRADE_SCALES,
} from "../utils/gpa";
import { IconPrinter } from "./Icons";

export default function CgpaView({
  student,
  pastSemesters,
  currentCourses,
  scaleKey,
  onChangeScale,
  simulatedGrades,
  onChangeSimulatedGrade,
  onClearSimulation,
  cgpaStats,
}) {
  const scale = GRADE_SCALES[scaleKey] ?? GRADE_SCALES["4.0"];
  const hasSimulation = Object.values(simulatedGrades).some((v) => v !== "");
  const standing = getAcademicStanding(cgpaStats.cgpa, scaleKey);

  // Baseline CGPA without simulated current semester grades
  const baseStats = pastSemesters.reduce(
    (acc, sem) => {
      const s = calculateSemesterGpa(sem.courses, scaleKey);
      return {
        credits: acc.credits + s.creditsAttempted,
        qp: acc.qp + s.qualityPoints,
      };
    },
    { credits: 0, qp: 0 },
  );
  const baseCgpa = baseStats.credits > 0 ? baseStats.qp / baseStats.credits : 0;
  const delta = cgpaStats.cgpa - baseCgpa;

  const currentSemSim = calculateSemesterGpa(currentCourses, scaleKey, simulatedGrades);

  return (
    <div className="space-y-6">
      {/* Header & Scale Toggle */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">CGPA & Academic Transcript</h2>
          <p className="text-xs text-slate-500">
            Track cumulative GPA, switch grading scales, and simulate target grades for Fall 2026/2027.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {Object.entries(GRADE_SCALES).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => onChangeScale(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  scaleKey === key
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <IconPrinter className="w-4 h-4" />
            Print Transcript
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-indigo-600 text-white rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
            {hasSimulation ? "Projected CGPA" : "Official CGPA"}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold">{cgpaStats.cgpa.toFixed(2)}</span>
            <span className="text-sm text-indigo-200">/ {scale.max.toFixed(2)}</span>
          </div>
          {hasSimulation && (
            <p className="mt-2 text-xs text-indigo-100">
              {delta >= 0 ? "+" : ""}
              {delta.toFixed(2)} vs official ({baseCgpa.toFixed(2)})
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Academic Standing
          </p>
          <p className="mt-2 text-lg font-bold text-slate-900">{standing.label}</p>
          <p className="mt-2 text-xs text-slate-500">{student.department}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Quality Points
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {cgpaStats.totalQualityPoints.toFixed(1)}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Across {cgpaStats.totalCredits} graded credits
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Scale Legend ({scale.label})
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {scale.tiers.slice(0, 6).map((t) => (
              <span
                key={t.grade}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
              >
                {t.grade}={t.points.toFixed(1)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive What-If CGPA Simulator */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              What-If Grade Simulator (Fall 2026/2027)
            </h3>
            <p className="text-xs text-slate-500">
              Pick expected grades for your current courses to preview your Semester GPA and new CGPA.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {currentSemSim.creditsAttempted > 0 && (
              <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
                Simulated Term GPA: {currentSemSim.gpa.toFixed(2)} ({currentSemSim.creditsAttempted}u)
              </span>
            )}
            {hasSimulation && (
              <button
                type="button"
                onClick={onClearSimulation}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                Reset Simulator
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {currentCourses.map((course) => {
            const selected = simulatedGrades[course.code] ?? "";
            return (
              <div
                key={course.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-indigo-700">
                    {course.code} • {course.credits}u
                  </div>
                  <div className="text-sm font-semibold text-slate-800 truncate">
                    {course.title}
                  </div>
                </div>
                <select
                  aria-label={`Simulated grade for ${course.code}`}
                  value={selected}
                  onChange={(e) => onChangeSimulatedGrade(course.code, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Pending</option>
                  {scale.tiers.map((tier) => (
                    <option key={tier.grade} value={tier.grade}>
                      {tier.grade} ({tier.points.toFixed(1)})
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </section>

      {/* Semester-by-Semester Transcript */}
      <div className="space-y-4">
        {[...pastSemesters].reverse().map((sem) => {
          const semStats = calculateSemesterGpa(sem.courses, scaleKey);
          return (
            <section
              key={sem.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{sem.label}</h3>
                  <p className="text-xs text-slate-500">{sem.courses.length} courses completed</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-slate-600">
                    Units: <strong className="text-slate-900">{semStats.creditsAttempted}</strong>
                  </span>
                  <span className="text-slate-600">
                    Quality Points:{" "}
                    <strong className="text-slate-900">{semStats.qualityPoints.toFixed(1)}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                    Semester GPA: {semStats.gpa.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-5">Code</th>
                      <th className="py-2.5 px-4">Course Title</th>
                      <th className="py-2.5 px-4 text-center">Credits</th>
                      <th className="py-2.5 px-4 text-center">Score</th>
                      <th className="py-2.5 px-4 text-center">Grade</th>
                      <th className="py-2.5 px-5 text-right">Grade Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {sem.courses.map((c) => {
                      const info = getGradeInfo(c.score, scaleKey);
                      return (
                        <tr key={c.code} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-5 font-semibold text-slate-900">{c.code}</td>
                          <td className="py-2.5 px-4 text-slate-700">{c.title}</td>
                          <td className="py-2.5 px-4 text-center text-slate-700">{c.credits}</td>
                          <td className="py-2.5 px-4 text-center text-slate-700">{c.score}%</td>
                          <td className="py-2.5 px-4 text-center">
                            <span className="inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-800">
                              {info?.grade}
                            </span>
                          </td>
                          <td className="py-2.5 px-5 text-right font-semibold text-slate-900">
                            {info ? (info.points * c.credits).toFixed(1) : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
