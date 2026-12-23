import { COURSE_COLORS, DAYS } from "../data/portalData";
import { formatHour, getAcademicStanding, GRADE_SCALES } from "../utils/gpa";
import { IconAward, IconBook, IconCalendar, IconClock, IconMapPin } from "./Icons";

const STANDING_STYLES = {
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function OverviewView({
  student,
  currentCourses,
  cgpaStats,
  scaleKey,
  onNavigate,
}) {
  const maxScale = GRADE_SCALES[scaleKey]?.max ?? 4.0;
  const standing = getAcademicStanding(cgpaStats.cgpa, scaleKey);
  const currentCredits = currentCourses.reduce((sum, c) => sum + c.credits, 0);

  const dayIndex = new Date().getDay(); // 0=Sun, 1=Mon..5=Fri, 6=Sat
  const activeDay = dayIndex >= 1 && dayIndex <= 5 ? DAYS[dayIndex - 1] : "Mon";
  const isWeekend = dayIndex === 0 || dayIndex === 6;

  const todaysClasses = currentCourses
    .flatMap((course) =>
      (course.sessions ?? [])
        .filter((s) => s.day === activeDay)
        .map((s) => ({
          ...s,
          code: course.code,
          title: course.title,
          lecturer: course.lecturer,
          color: course.color,
        })),
    )
    .sort((a, b) => a.startHour - b.startHour);

  const completedSemesters = cgpaStats.breakdown.filter((b) => b.creditsAttempted > 0);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Cumulative GPA
            </span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <IconAward className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">
              {cgpaStats.cgpa.toFixed(2)}
            </span>
            <span className="text-sm text-slate-500">/ {maxScale.toFixed(2)}</span>
          </div>
          <div className="mt-3">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                STANDING_STYLES[standing.tone]
              }`}
            >
              {standing.label}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Registered Courses
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <IconBook className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{currentCourses.length}</span>
            <span className="text-sm text-slate-500">courses this term</span>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Fall 2026/2027 • {student.level}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Semester Credits
            </span>
            <span className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <IconCalendar className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{currentCredits}</span>
            <span className="text-sm text-slate-500">/ {student.maxCredits} max units</span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full transition-all"
              style={{ width: `${Math.min(100, (currentCredits / student.maxCredits) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Credits Completed
            </span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <IconClock className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">
              {cgpaStats.totalCredits}
            </span>
            <span className="text-sm text-slate-500">earned units</span>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Across {completedSemesters.length} graded semesters
          </p>
        </div>
      </div>

      {/* Main Grid: Today's Timetable & GPA Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Today's Schedule */}
        <section className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {isWeekend ? "Monday's Upcoming Schedule" : `Today's Classes (${activeDay})`}
              </h2>
              <p className="text-xs text-slate-500">
                {todaysClasses.length} session{todaysClasses.length === 1 ? "" : "s"} scheduled
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("timetable")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Full Timetable →
            </button>
          </div>

          {todaysClasses.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No classes scheduled for {activeDay}.
            </div>
          ) : (
            <div className="space-y-3">
              {todaysClasses.map((item, idx) => {
                const palette = COURSE_COLORS[item.color] ?? COURSE_COLORS.indigo;
                return (
                  <div
                    key={`${item.code}-${idx}`}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border ${palette.bg} ${palette.border}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`w-1.5 self-stretch rounded-full ${palette.accent}`} />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-bold ${palette.text}`}>{item.code}</span>
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${palette.badge}`}>
                            {item.type}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{item.lecturer}</p>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-start sm:items-end gap-2 sm:gap-1 text-xs text-slate-700 pl-4 sm:pl-0">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <IconClock className="w-3.5 h-3.5 text-slate-500" />
                        {formatHour(item.startHour)} – {formatHour(item.endHour)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <IconMapPin className="w-3.5 h-3.5 text-slate-500" />
                        {item.room}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Semester GPA History */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">GPA Progression</h2>
                <p className="text-xs text-slate-500">Per-semester performance ({scaleKey} scale)</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("cgpa")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                CGPA Calculator →
              </button>
            </div>

            <div className="space-y-3 mt-2">
              {completedSemesters.map((sem) => {
                const pct = Math.min(100, (sem.gpa / maxScale) * 100);
                return (
                  <div key={sem.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">{sem.shortLabel}</span>
                      <span className="font-semibold text-slate-900">
                        {sem.gpa.toFixed(2)}{" "}
                        <span className="text-slate-400 font-normal">({sem.creditsAttempted}u)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Advisor: <strong className="text-slate-800">{student.advisor}</strong></span>
            <span>ID: <strong className="text-slate-800">{student.studentId}</strong></span>
          </div>
        </section>
      </div>

      {/* Active Courses Quick List */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Current Semester Courses</h2>
            <p className="text-xs text-slate-500">Enrolled courses and attendance status</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("courses")}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Manage Courses →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Course</th>
                <th className="py-2.5 px-4">Lecturer</th>
                <th className="py-2.5 px-4">Credits</th>
                <th className="py-2.5 px-4">Attendance</th>
                <th className="py-2.5 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentCourses.map((course) => (
                <tr key={course.code} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{course.code}</div>
                    <div className="text-xs text-slate-500">{course.title}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 text-xs sm:text-sm">{course.lecturer}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{course.credits}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            course.attendance >= 90 ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${course.attendance}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-700">{course.attendance}%</span>
                    </div>
                  </td>
                  <td className="py-3 pl-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                      {course.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
