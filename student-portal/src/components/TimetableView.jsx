import { useState } from "react";
import { COURSE_COLORS, DAYS } from "../data/portalData";
import { formatHour } from "../utils/gpa";
import { IconClock, IconMapPin, IconPrinter } from "./Icons";

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const ROW_HEIGHT = 56; // px per hour

export default function TimetableView({ currentCourses }) {
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedSession, setSelectedSession] = useState(null);

  const allSessions = currentCourses.flatMap((course) =>
    (course.sessions ?? []).map((session, idx) => ({
      id: `${course.code}-${session.day}-${session.startHour}-${idx}`,
      code: course.code,
      title: course.title,
      lecturer: course.lecturer,
      credits: course.credits,
      color: course.color,
      ...session,
    })),
  );

  const filteredSessions =
    typeFilter === "All"
      ? allSessions
      : allSessions.filter((s) => s.type === typeFilter);

  const totalWeeklyHours = filteredSessions.reduce(
    (sum, s) => sum + (s.endHour - s.startHour),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Weekly Class Timetable</h2>
          <p className="text-xs text-slate-500">
            Fall 2026/2027 • {filteredSessions.length} sessions ({totalWeeklyHours} contact hours/week)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          <select
            aria-label="Filter by session type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Types</option>
            <option value="Lecture">Lectures Only</option>
            <option value="Lab">Labs Only</option>
            <option value="Tutorial">Tutorials Only</option>
          </select>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === "grid" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600"
              }`}
            >
              Weekly Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === "list" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600"
              }`}
            >
              Daily List
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <IconPrinter className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Selected Session Detail Card */}
      {selectedSession && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                {selectedSession.code}
              </span>
              <span className="text-xs font-semibold text-indigo-800">{selectedSession.type}</span>
              <span className="text-xs text-slate-600">• {selectedSession.credits} Credits</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-1">{selectedSession.title}</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {selectedSession.day}, {formatHour(selectedSession.startHour)} –{" "}
              {formatHour(selectedSession.endHour)} • Venue: {selectedSession.room} •{" "}
              {selectedSession.lecturer}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedSession(null)}
            className="text-xs font-semibold text-indigo-700 hover:underline self-start sm:self-center cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Weekly Grid View */}
      {viewMode === "grid" ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
          <div className="min-w-[780px]">
            {/* Day Header */}
            <div className="grid grid-cols-[88px_repeat(5,minmax(0,1fr))] border-b border-slate-200 bg-slate-50">
              <div className="py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Time
              </div>
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="py-3 px-3 text-center text-xs font-bold uppercase tracking-wider text-slate-700 border-l border-slate-200"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Time Grid Body */}
            <div className="grid grid-cols-[88px_repeat(5,minmax(0,1fr))] relative">
              {/* Time labels column */}
              <div>
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    className="px-3 py-2 text-[11px] font-medium text-slate-500 border-b border-slate-100"
                  >
                    {formatHour(hour)}
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {DAYS.map((day) => {
                const daySessions = filteredSessions.filter((s) => s.day === day);
                return (
                  <div
                    key={day}
                    className="relative border-l border-slate-200"
                    style={{ height: `${HOURS.length * ROW_HEIGHT}px` }}
                  >
                    {/* Hour guide lines */}
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: `${ROW_HEIGHT}px` }}
                        className="border-b border-slate-100"
                      />
                    ))}

                    {/* Positioned class blocks */}
                    {daySessions.map((session) => {
                      const top = (session.startHour - HOURS[0]) * ROW_HEIGHT + 3;
                      const height = (session.endHour - session.startHour) * ROW_HEIGHT - 6;
                      const palette = COURSE_COLORS[session.color] ?? COURSE_COLORS.indigo;

                      return (
                        <button
                          key={session.id}
                          type="button"
                          onClick={() => setSelectedSession(session)}
                          style={{ top: `${top}px`, height: `${height}px` }}
                          className={`absolute left-1.5 right-1.5 rounded-xl border p-2 text-left transition-shadow hover:shadow-md overflow-hidden cursor-pointer flex flex-col justify-between ${palette.bg} ${palette.border}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className={`text-[11px] font-bold ${palette.text}`}>
                                {session.code}
                              </span>
                              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${palette.badge}`}>
                                {session.type}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900 leading-tight mt-0.5 line-clamp-2">
                              {session.title}
                            </p>
                          </div>
                          <div className="text-[11px] text-slate-600 truncate">
                            {session.room}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Daily Agenda View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {DAYS.map((day) => {
            const daySessions = filteredSessions
              .filter((s) => s.day === day)
              .sort((a, b) => a.startHour - b.startHour);

            return (
              <section
                key={day}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-sm font-bold text-slate-900">{day}</h3>
                  <span className="text-xs text-slate-500">
                    {daySessions.length} class{daySessions.length === 1 ? "" : "es"}
                  </span>
                </div>

                {daySessions.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No classes scheduled.</p>
                ) : (
                  <div className="space-y-2.5">
                    {daySessions.map((session) => {
                      const palette = COURSE_COLORS[session.color] ?? COURSE_COLORS.indigo;
                      return (
                        <div
                          key={session.id}
                          className={`rounded-xl border p-3 ${palette.bg} ${palette.border}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-bold ${palette.text}`}>
                              {session.code}
                            </span>
                            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${palette.badge}`}>
                              {session.type}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 mt-1">
                            {session.title}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <IconClock className="w-3.5 h-3.5" />
                              {formatHour(session.startHour)}–{formatHour(session.endHour)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <IconMapPin className="w-3.5 h-3.5" />
                              {session.room}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
