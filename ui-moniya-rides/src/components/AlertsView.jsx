import { useState } from "react";
import {
  PICKUP_SPOTS,
  formatDateShort,
  relativeTime,
  toLocalISODate,
} from "../lib/config";
import {
  getBrowserNotificationSupport,
  requestBrowserNotifications,
} from "../lib/notifications";
import { BellIcon, CalendarIcon, TrashIcon } from "./Icons";

export function AlertsView({
  dayAlerts,
  notifications,
  onAddDayAlert,
  onRemoveDayAlert,
  onMarkAllRead,
  onOpenRide,
  onNotifyToast,
}) {
  const [alertDate, setAlertDate] = useState(toLocalISODate(2));
  const [pickupSpot, setPickupSpot] = useState("Any");
  const [permission, setPermission] = useState(getBrowserNotificationSupport());

  async function handleEnablePush() {
    const status = await requestBrowserNotifications();
    setPermission(status);
    if (status === "granted") {
      onNotifyToast("Browser alerts turned on!");
    } else if (status === "denied") {
      onNotifyToast("Browser blocked notifications — you'll still see in-app alerts.", "error");
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    onAddDayAlert(alertDate, pickupSpot);
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-5">
      {/* Subscribe to a Travel Day */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-stone-900">
              Travel Day Alerts
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Pick the day you plan to go home — we’ll alert you the moment a UI student posts a Moniya ride.
            </p>
          </div>
          {permission !== "unsupported" && (
            <button
              type="button"
              onClick={handleEnablePush}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                permission === "granted"
                  ? "bg-emerald-50 text-[#0F5132] border border-emerald-200"
                  : "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
              }`}
            >
              {permission === "granted" ? "Push On ✓" : "Enable Push"}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="date"
            min={toLocalISODate(0)}
            required
            value={alertDate}
            onChange={(e) => setAlertDate(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          />
          <select
            value={pickupSpot}
            onChange={(e) => setPickupSpot(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          >
            <option value="Any">Any UI Pickup Spot</option>
            {PICKUP_SPOTS.map((spot) => (
              <option key={spot} value={spot}>
                {spot}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-sm font-bold cursor-pointer transition-colors"
          >
            Notify Me
          </button>
        </form>

        {/* Active Subscriptions */}
        {dayAlerts.length === 0 ? (
          <p className="text-xs text-stone-500 bg-stone-50 rounded-xl p-3 border border-dashed border-stone-200 text-center">
            No active day alerts yet. Subscribe to a travel date above.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {dayAlerts.map((da) => (
              <div
                key={da.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#0F5132]"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>{formatDateShort(da.alertDate)}</span>
                <span className="text-emerald-700/70">· {da.pickupSpot}</span>
                <button
                  type="button"
                  onClick={() => onRemoveDayAlert(da.id)}
                  className="p-0.5 rounded-full hover:bg-emerald-200/70 text-emerald-800 cursor-pointer"
                  aria-label="Remove day alert"
                >
                  <TrashIcon className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Notifications Feed */}
      <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <BellIcon className="w-4 h-4 text-[#0F5132]" />
            <h2 className="text-base font-extrabold text-stone-900">Notifications</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-bold">
                {unreadCount} new
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-bold text-[#0F5132] hover:underline cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            You’re all caught up! Alerts about new rides and riders joining your trips will appear here.
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {notifications.map((n) => (
              <li
                key={n.id}
                onClick={() => n.rideId && onOpenRide(n.rideId, n.id)}
                className={`px-4 sm:px-5 py-3.5 flex items-start gap-3 transition-colors ${
                  n.rideId ? "cursor-pointer hover:bg-stone-50" : ""
                } ${n.isRead ? "bg-white" : "bg-emerald-50/40"}`}
              >
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    n.isRead
                      ? "bg-stone-200"
                      : n.type === "ride_cancelled"
                        ? "bg-red-500"
                        : n.type === "ride_full"
                          ? "bg-amber-500"
                          : "bg-[#0F5132]"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-stone-900 leading-snug">
                      {n.title}
                    </div>
                    <span className="text-[11px] text-stone-400 shrink-0">
                      {relativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                    {n.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
