import { CheckCircleIcon, CloseIcon } from "./Icons";

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm pointer-events-auto">
      <div
        role="status"
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium transition-all ${
          isError
            ? "bg-red-950 text-red-50 border-red-800"
            : "bg-[#0F5132] text-white border-emerald-700"
        }`}
      >
        {!isError && <CheckCircleIcon className="w-4 h-4 text-amber-300 shrink-0" />}
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="p-0.5 rounded-lg opacity-80 hover:opacity-100 cursor-pointer"
          aria-label="Dismiss notification"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
