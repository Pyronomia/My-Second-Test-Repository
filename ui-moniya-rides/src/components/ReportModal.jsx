import { useState } from "react";
import { REPORT_REASONS } from "../lib/config";
import { CloseIcon, FlagIcon } from "./Icons";

export function ReportModal({ rideId, onClose, onSubmit }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");

  if (!rideId) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({ rideId, reason, details });
    setDetails("");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2 text-red-700">
            <FlagIcon className="w-4 h-4" />
            <h2 className="text-base font-extrabold text-stone-900">Report Ride</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
            aria-label="Close report dialog"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <label className="block">
            <span className="text-xs font-bold text-stone-700">What happened?</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-stone-700">Details (optional)</span>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share anything that helps keep UI students safe."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm resize-none"
            />
          </label>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer"
          >
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );
}
