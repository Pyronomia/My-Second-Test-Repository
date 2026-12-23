import { useState } from "react";
import { formatNaira, getFarePerPerson } from "../lib/config";

export function FareSplitCard({ defaultFare = 6000, compact = false }) {
  const [fare, setFare] = useState(defaultFare);

  const splits = [2, 3, 4].map((count) => ({
    count,
    each: getFarePerPerson(fare, count),
  }));

  if (compact) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200/90 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Bolt est.
          </span>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-500">
              ₦
            </span>
            <input
              type="number"
              min="1000"
              max="30000"
              step="200"
              value={fare}
              onChange={(e) => setFare(e.target.value)}
              className="w-24 pl-6 pr-2 py-1 text-sm font-semibold text-stone-900 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              aria-label="Estimated Bolt fare in Naira"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {splits.map((s) => (
            <span
              key={s.count}
              className={`px-2.5 py-1 rounded-full font-semibold ${
                s.count === 4
                  ? "bg-emerald-50 text-[#0F5132] ring-1 ring-emerald-200"
                  : "bg-stone-100 text-stone-700"
              }`}
            >
              {s.count} riders: {formatNaira(s.each)}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900">Bolt Fare Splitter</h3>
          <p className="text-xs text-stone-500">
            Estimate what each student pays equally.
          </p>
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-500">
            ₦
          </span>
          <input
            type="number"
            min="1000"
            max="30000"
            step="200"
            value={fare}
            onChange={(e) => setFare(e.target.value)}
            className="w-28 pl-7 pr-2.5 py-1.5 text-sm font-bold text-stone-900 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
            aria-label="Total Bolt fare in Naira"
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {splits.map((s) => (
          <div
            key={s.count}
            className={`rounded-xl p-2.5 text-center border ${
              s.count === 4
                ? "bg-emerald-50 border-emerald-200"
                : "bg-stone-50 border-stone-200/80"
            }`}
          >
            <div className="text-[11px] font-medium text-stone-500">
              {s.count} students
            </div>
            <div
              className={`text-sm font-extrabold mt-0.5 ${
                s.count === 4 ? "text-[#0F5132]" : "text-stone-900"
              }`}
            >
              {formatNaira(s.each)}
            </div>
            <div className="text-[10px] text-stone-400">each</div>
          </div>
        ))}
      </div>
    </div>
  );
}
