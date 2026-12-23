import { useState } from "react";
import {
  MAX_RIDERS,
  PICKUP_SPOTS,
  TRAIN_TARGETS,
  formatNaira,
  getFarePerPerson,
  toLocalISODate,
} from "../lib/config";
import { CloseIcon } from "./Icons";

export function PostRideModal({ open, onClose, onSubmit, defaultPickup }) {
  const [departureDate, setDepartureDate] = useState(toLocalISODate(1));
  const [departureTime, setDepartureTime] = useState("14:00");
  const [pickupSpot, setPickupSpot] = useState(defaultPickup || "UI Main Gate");
  const [trainTarget, setTrainTarget] = useState(TRAIN_TARGETS[2]);
  const [estimatedFare, setEstimatedFare] = useState(6000);
  const [extraTaken, setExtraTaken] = useState(0);
  const [femaleOnly, setFemaleOnly] = useState(false);
  const [hasLuggageSpace, setHasLuggageSpace] = useState(true);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const openSeats = MAX_RIDERS - (1 + Number(extraTaken));
  const split4 = getFarePerPerson(estimatedFare, MAX_RIDERS);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const result = onSubmit({
      departureDate,
      departureTime,
      pickupSpot,
      trainTarget,
      estimatedFare: Number(estimatedFare) || 6000,
      extraTaken: Number(extraTaken) || 0,
      femaleOnly,
      hasLuggageSpace,
      notes,
    });
    if (result?.error) {
      setError(result.error);
      return;
    }
    setNotes("");
    setExtraTaken(0);
    setFemaleOnly(false);
    setHasLuggageSpace(true);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-stone-950/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-stone-100">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">
              Post a Moniya Ride
            </h2>
            <p className="text-xs text-stone-500">
              Students subscribed to that day get notified immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
            aria-label="Close post ride form"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-stone-700">Departure Date</span>
              <input
                type="date"
                min={toLocalISODate(0)}
                required
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-stone-700">Pickup Time</span>
              <input
                type="time"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-stone-700">Campus Pickup Spot</span>
            <select
              value={pickupSpot}
              onChange={(e) => setPickupSpot(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
            >
              {PICKUP_SPOTS.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-bold text-stone-700">Target Train</span>
            <select
              value={trainTarget}
              onChange={(e) => setTrainTarget(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
            >
              {TRAIN_TARGETS.map((train) => (
                <option key={train} value={train}>
                  {train}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-stone-700">
                Friends already with you
              </span>
              <select
                value={extraTaken}
                onChange={(e) => setExtraTaken(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              >
                <option value={0}>Just me (3 seats open)</option>
                <option value={1}>+1 friend (2 seats open)</option>
                <option value={2}>+2 friends (1 seat open)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-stone-700">
                Est. Bolt Fare (₦)
              </span>
              <input
                type="number"
                min="1000"
                max="30000"
                step="200"
                value={estimatedFare}
                onChange={(e) => setEstimatedFare(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              />
            </label>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-900 font-medium">
            Posting opens <strong>{openSeats} {openSeats === 1 ? "seat" : "seats"}</strong> (max 4 riders total) · about{" "}
            <strong>{formatNaira(split4)}</strong> per person when full.
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hasLuggageSpace}
                onChange={(e) => setHasLuggageSpace(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0F5132]"
              />
              Boot space for luggage
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={femaleOnly}
                onChange={(e) => setFemaleOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-rose-600"
              />
              Female riders only
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-stone-700">Note (optional)</span>
            <textarea
              rows={2}
              maxLength={220}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Leaving right after my 10am class, meeting at the gate."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700 resize-none"
            />
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            Publish Ride to UI Feed
          </button>
        </form>
      </div>
    </div>
  );
}
