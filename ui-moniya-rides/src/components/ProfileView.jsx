import { useState } from "react";
import {
  UI_HALLS,
  formatDateShort,
  formatPhoneDisplay,
  formatTime12h,
  getInitials,
  getRideSeatsTaken,
} from "../lib/config";
import { IS_SUPABASE_CONFIGURED } from "../lib/store";
import { FareSplitCard } from "./FareSplitCard";
import { ShieldCheckIcon } from "./Icons";

export function ProfileView({
  currentUser,
  allUsers,
  myRides,
  onUpdateProfile,
  onSwitchUser,
  onOpenRide,
  onOpenAuth,
  onResetDemo,
}) {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName || "");
  const [phoneWhatsapp, setPhoneWhatsapp] = useState(currentUser?.phoneWhatsapp || "");
  const [hallOfResidence, setHallOfResidence] = useState(
    currentUser?.hallOfResidence || UI_HALLS[0]
  );
  const [department, setDepartment] = useState(currentUser?.department || "");
  const [error, setError] = useState("");

  function startEdit() {
    setFullName(currentUser.fullName);
    setPhoneWhatsapp(currentUser.phoneWhatsapp);
    setHallOfResidence(currentUser.hallOfResidence || UI_HALLS[0]);
    setDepartment(currentUser.department || "");
    setError("");
    setEditing(true);
  }

  function handleSave(e) {
    e.preventDefault();
    setError("");
    const res = onUpdateProfile({
      fullName,
      phoneWhatsapp,
      hallOfResidence,
      department,
    });
    if (res?.error) {
      setError(res.error);
      return;
    }
    setEditing(false);
  }

  if (!currentUser) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-3">
        <h2 className="text-lg font-extrabold text-stone-900">Sign in to manage your rides</h2>
        <p className="text-xs text-stone-500">
          Use your UI student email to post trips, join seats, and unlock WhatsApp contacts.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-5 py-2.5 rounded-xl bg-[#0F5132] text-white text-sm font-bold cursor-pointer"
        >
          Sign In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* User Card */}
      <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#0F5132] text-white font-extrabold text-lg flex items-center justify-center shrink-0">
              {getInitials(currentUser.fullName)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-base font-extrabold text-stone-900 truncate">
                  {currentUser.fullName}
                </h2>
                {currentUser.verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#0F5132] border border-emerald-200">
                    <ShieldCheckIcon className="w-3 h-3" /> Verified UI
                  </span>
                )}
              </div>
              <div className="text-xs text-stone-500 truncate">{currentUser.studentEmail}</div>
              <div className="text-xs font-semibold text-stone-700 mt-1">
                WhatsApp: {formatPhoneDisplay(currentUser.phoneWhatsapp)}
              </div>
            </div>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={startEdit}
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer shrink-0"
            >
              Edit
            </button>
          )}
        </div>

        {!editing ? (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 font-medium">
              {currentUser.hallOfResidence || "Hall not set"}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 font-medium">
              {currentUser.department || "Department not set"}
            </span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3 pt-3 border-t border-stone-100">
            {error && (
              <div className="p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-bold text-stone-700">Full Name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-stone-700">WhatsApp Number</span>
                <input
                  type="tel"
                  required
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-stone-700">Hall / Area</span>
                <select
                  value={hallOfResidence}
                  onChange={(e) => setHallOfResidence(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm"
                >
                  {UI_HALLS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-stone-700">Department</span>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* My Rides */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-extrabold text-stone-900">
          My Trips ({myRides.length})
        </h3>
        {myRides.length === 0 ? (
          <p className="text-xs text-stone-500">
            You haven’t posted or joined any Moniya rides yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {myRides.map((r) => {
              const seats = getRideSeatsTaken(r);
              return (
                <li
                  key={r.id}
                  onClick={() => onOpenRide(r.id)}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border border-stone-200 hover:border-emerald-300 bg-stone-50/70 cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-900 truncate">
                      {r.pickupSpot} → Moniya
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      {formatDateShort(r.departureDate)} at {formatTime12h(r.departureTime)} ·{" "}
                      {r.creatorId === currentUser.id ? "Host" : "Rider"}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                      r.status === "cancelled"
                        ? "bg-red-50 text-red-700"
                        : seats >= r.maxRiders
                          ? "bg-stone-200 text-stone-700"
                          : "bg-emerald-100 text-[#0F5132]"
                    }`}
                  >
                    {r.status === "cancelled" ? "Cancelled" : `${seats}/${r.maxRiders}`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Interactive Fare Splitter */}
      <FareSplitCard defaultFare={6000} />

      {/* Backend Mode & Demo Switcher */}
      <section className="bg-stone-100/80 rounded-2xl border border-stone-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="text-xs font-bold text-stone-900">
              Storage Mode:{" "}
              <span className={IS_SUPABASE_CONFIGURED ? "text-[#0F5132]" : "text-amber-700"}>
                {IS_SUPABASE_CONFIGURED ? "Supabase Connected" : "Local Demo Mode"}
              </span>
            </div>
            <p className="text-[11px] text-stone-600 mt-0.5">
              Switch between demo UI students to test posting, Day Alerts, and privacy-gated WhatsApp numbers.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDemo}
            className="text-[11px] font-bold text-stone-600 hover:text-stone-900 underline cursor-pointer"
          >
            Reset demo data
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {allUsers.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => onSwitchUser(u.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                u.id === currentUser.id
                  ? "bg-[#0F5132] text-white"
                  : "bg-white border border-stone-200 text-stone-700 hover:border-emerald-300"
              }`}
            >
              {u.fullName.split(" ")[0]}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer"
          >
            + New Student
          </button>
        </div>
      </section>
    </div>
  );
}
