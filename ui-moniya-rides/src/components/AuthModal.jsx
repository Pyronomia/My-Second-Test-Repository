import { useState } from "react";
import { DEMO_INVITE_CODE, UI_HALLS } from "../lib/config";
import { CloseIcon, ShieldCheckIcon } from "./Icons";

export function AuthModal({ open, onClose, onRegister, onLogin, sampleUsers = [], onQuickSwitch }) {
  const [mode, setMode] = useState("signup");
  const [useInviteFallback, setUseInviteFallback] = useState(false);
  const [fullName, setFullName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [phoneWhatsapp, setPhoneWhatsapp] = useState("");
  const [hallOfResidence, setHallOfResidence] = useState(UI_HALLS[0]);
  const [department, setDepartment] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const result =
      mode === "login"
        ? onLogin(studentEmail)
        : onRegister({
            fullName,
            studentEmail,
            phoneWhatsapp,
            hallOfResidence,
            department,
            useInviteFallback,
            inviteCode,
          });

    if (result?.error) {
      setError(result.error);
      return;
    }
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-stone-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F5132] bg-emerald-50 px-2.5 py-1 rounded-full mb-1.5">
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              UI Students Only
            </div>
            <h2 className="text-lg font-extrabold text-stone-900">
              {mode === "signup" ? "Create your UIRide profile" : "Welcome back"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
            aria-label="Close sign in"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Tabs */}
          <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === "signup" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === "login" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
              }`}
            >
              Log In
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "signup" && (
              <label className="block">
                <span className="text-xs font-bold text-stone-700">Full Name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Folake Balogun"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                />
              </label>
            )}

            <label className="block">
              <span className="text-xs font-bold text-stone-700">
                {mode === "signup" && useInviteFallback
                  ? "Email Address (with Invite Code)"
                  : "UI Student Email"}
              </span>
              <input
                type="email"
                required
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                placeholder={
                  mode === "signup" && useInviteFallback
                    ? "you@gmail.com"
                    : "name@stu.ui.edu.ng"
                }
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
              />
            </label>

            {mode === "signup" && (
              <>
                <label className="flex items-start gap-2 text-xs text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useInviteFallback}
                    onChange={(e) => setUseInviteFallback(e.target.checked)}
                    className="mt-0.5 accent-[#0F5132]"
                  />
                  <span>
                    Don’t use your UI email actively? Verify with a campus invite code instead.
                  </span>
                </label>

                {useInviteFallback && (
                  <label className="block">
                    <span className="text-xs font-bold text-stone-700">
                      UI Campus Invite Code
                    </span>
                    <input
                      type="text"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder={DEMO_INVITE_CODE}
                      className="mt-1 w-full px-3 py-2.5 rounded-xl border border-amber-300 bg-amber-50/50 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    />
                    <span className="text-[11px] text-stone-500 mt-1 block">
                      Demo invite code: <strong>{DEMO_INVITE_CODE}</strong>
                    </span>
                  </label>
                )}

                <label className="block">
                  <span className="text-xs font-bold text-stone-700">
                    WhatsApp Number (kept private until you join a ride)
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneWhatsapp}
                    onChange={(e) => setPhoneWhatsapp(e.target.value)}
                    placeholder="0803 123 4567"
                    className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-bold text-stone-700">Hall / Area</span>
                    <select
                      value={hallOfResidence}
                      onChange={(e) => setHallOfResidence(e.target.value)}
                      className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    >
                      {UI_HALLS.map((hall) => (
                        <option key={hall} value={hall}>
                          {hall}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-stone-700">
                      Department (optional)
                    </span>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Computer Science"
                      className="mt-1 w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </label>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {mode === "signup" ? "Join UIRide" : "Sign In"}
            </button>
          </form>

          {/* Demo switcher */}
          {sampleUsers.length > 0 && (
            <div className="pt-3 border-t border-stone-100">
              <div className="text-[11px] font-bold uppercase tracking-wide text-stone-400 mb-2">
                Demo Quick Switch (test contact privacy & alerts)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sampleUsers.slice(0, 4).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      onQuickSwitch(u.id);
                      onClose();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-[#0F5132] text-xs font-semibold text-stone-700 cursor-pointer transition-colors"
                  >
                    {u.fullName.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
