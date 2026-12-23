import {
  buildWhatsAppLink,
  formatDateFull,
  formatNaira,
  formatPhoneDisplay,
  formatTime12h,
  getFarePerPerson,
  getInitials,
  getRideSeatsTaken,
  normalizeNigerianPhone,
} from "../lib/config";
import {
  CalendarIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  FlagIcon,
  LockIcon,
  LuggageIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  TrainIcon,
  UnlockIcon,
  WhatsAppIcon,
} from "./Icons";

export function RideDetailModal({
  ride,
  usersById,
  currentUserId,
  onClose,
  onJoin,
  onLeave,
  onToggleCancel,
  onReport,
  onCopy,
}) {
  if (!ride) return null;

  const creator = usersById[ride.creatorId];
  const seatsTaken = getRideSeatsTaken(ride);
  const seatsLeft = Math.max(0, ride.maxRiders - seatsTaken);
  const isMember = currentUserId ? ride.members.includes(currentUserId) : false;
  const isCreator = currentUserId ? ride.creatorId === currentUserId : false;
  const isFull = seatsTaken >= ride.maxRiders || ride.status === "full";
  const isCancelled = ride.status === "cancelled";

  const splitNow = getFarePerPerson(ride.estimatedFare, seatsTaken);
  const splitFull = getFarePerPerson(ride.estimatedFare, ride.maxRiders);

  const memberProfiles = ride.members
    .map((id) => usersById[id])
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-stone-950/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isCancelled
                    ? "bg-red-50 text-red-700"
                    : isFull
                      ? "bg-stone-100 text-stone-700"
                      : "bg-emerald-50 text-[#0F5132]"
                }`}
              >
                {isCancelled
                  ? "Cancelled"
                  : isFull
                    ? `Full (${seatsTaken}/${ride.maxRiders})`
                    : `${seatsLeft} ${seatsLeft === 1 ? "seat" : "seats"} open`}
              </span>
              {ride.femaleOnly && (
                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold">
                  Female riders only
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-stone-900 mt-2 leading-tight">
              {ride.pickupSpot} → Moniya Station
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0"
            aria-label="Close details"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Trip Facts */}
          <div className="grid grid-cols-2 gap-3 bg-[#F8F7F4] rounded-2xl p-3.5 border border-stone-200/80 text-sm">
            <div className="flex items-start gap-2">
              <CalendarIcon className="w-4 h-4 text-[#0F5132] mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] font-medium text-stone-500">Departure Date</div>
                <div className="font-bold text-stone-900">{formatDateFull(ride.departureDate)}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ClockIcon className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] font-medium text-stone-500">Pickup Time</div>
                <div className="font-bold text-stone-900">{formatTime12h(ride.departureTime)}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPinIcon className="w-4 h-4 text-[#0F5132] mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] font-medium text-stone-500">Pickup Point</div>
                <div className="font-bold text-stone-900">{ride.pickupSpot}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <TrainIcon className="w-4 h-4 text-stone-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] font-medium text-stone-500">Target Train</div>
                <div className="font-bold text-stone-900">{ride.trainTarget || "Flexible"}</div>
              </div>
            </div>
          </div>

          {/* Notes & Luggage */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-600">
              <LuggageIcon className="w-4 h-4 text-stone-500" />
              {ride.hasLuggageSpace
                ? "Boot luggage space available (medium boxes OK)"
                : "Light bags / backpacks only"}
            </div>
            {ride.notes && (
              <p className="text-sm text-stone-700 bg-amber-50/70 border border-amber-200/70 rounded-xl px-3.5 py-2.5 leading-relaxed">
                “{ride.notes}”
              </p>
            )}
          </div>

          {/* Fare Split Box */}
          <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-emerald-900">
                Estimated Bolt split ({formatNaira(ride.estimatedFare)} total)
              </div>
              <div className="text-[11px] text-emerald-700 mt-0.5">
                Pay driver directly together — UIRide takes ₦0.
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-base font-extrabold text-[#0F5132]">
                {formatNaira(splitNow)}
              </div>
              <div className="text-[10px] font-semibold text-emerald-800">
                {seatsTaken < ride.maxRiders
                  ? `${formatNaira(splitFull)} at 4 riders`
                  : "4-way split"}
              </div>
            </div>
          </div>

          {/* Riders & Privacy-Gated Contacts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-stone-900">
                Riders ({seatsTaken}/{ride.maxRiders})
              </h3>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                  isMember
                    ? "bg-emerald-50 text-[#0F5132]"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {isMember ? (
                  <>
                    <UnlockIcon className="w-3 h-3" /> Contacts unlocked
                  </>
                ) : (
                  <>
                    <LockIcon className="w-3 h-3" /> Join to view numbers
                  </>
                )}
              </span>
            </div>

            {!isMember && (
              <div className="text-xs text-stone-600 bg-stone-50 border border-dashed border-stone-300 rounded-xl px-3.5 py-2.5">
                For student privacy, WhatsApp numbers are only visible after you join this ride.
              </div>
            )}

            <ul className="space-y-2.5">
              {memberProfiles.map((person) => {
                const isThisHost = person.id === ride.creatorId;
                const isSelf = person.id === currentUserId;
                return (
                  <li
                    key={person.id}
                    className="rounded-2xl border border-stone-200 p-3 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#0F5132]/10 text-[#0F5132] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(person.fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-bold text-stone-900 truncate">
                              {person.fullName}
                            </span>
                            {person.verified && (
                              <ShieldCheckIcon
                                className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                                title="Verified UI student"
                              />
                            )}
                            {isThisHost && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                Host
                              </span>
                            )}
                            {isSelf && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-[#0F5132]">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-stone-500 truncate">
                            {[person.hallOfResidence, person.department]
                              .filter(Boolean)
                              .join(" • ") || "University of Ibadan"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Unlocked contact buttons */}
                    {isMember && !isSelf && (
                      <div className="flex items-center gap-2 pt-2 border-t border-stone-100 flex-wrap">
                        <a
                          href={buildWhatsAppLink(person.phoneWhatsapp, ride)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                          WhatsApp
                        </a>
                        <a
                          href={`tel:+${normalizeNigerianPhone(person.phoneWhatsapp)}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
                        >
                          <PhoneIcon className="w-3.5 h-3.5" />
                          Call
                        </a>
                        <button
                          type="button"
                          onClick={() => onCopy(formatPhoneDisplay(person.phoneWhatsapp))}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
                          title="Copy phone number"
                        >
                          <CopyIcon className="w-3.5 h-3.5" />
                          {formatPhoneDisplay(person.phoneWhatsapp)}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}

              {ride.extraTaken > 0 && (
                <li className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/50 p-3 text-xs font-semibold text-amber-900">
                  +{ride.extraTaken} extra {ride.extraTaken === 1 ? "friend" : "friends"} travelling with {creator?.fullName?.split(" ")[0] || "the host"} (already counted toward the 4-rider Bolt limit).
                </li>
              )}

              {!isCancelled && seatsLeft > 0 && (
                <li className="rounded-2xl border border-dashed border-stone-300 p-3 text-center text-xs text-stone-500 font-medium">
                  {seatsLeft} open {seatsLeft === 1 ? "seat" : "seats"} remaining (max 4 riders per Bolt).
                </li>
              )}
            </ul>
          </div>

          {/* Safety note + Report */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
            <span className="text-stone-500">
              Meet in well-lit campus spots like {ride.pickupSpot}.
            </span>
            {!isCreator && (
              <button
                type="button"
                onClick={() => onReport(ride.id)}
                className="inline-flex items-center gap-1 text-stone-500 hover:text-red-700 font-semibold shrink-0 cursor-pointer"
              >
                <FlagIcon className="w-3.5 h-3.5" />
                Report
              </button>
            )}
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="px-5 py-4 border-t border-stone-100 bg-white safe-pb flex items-center gap-2.5">
          {isCreator ? (
            <button
              type="button"
              onClick={() => onToggleCancel(ride.id, !isCancelled)}
              className={`w-full py-3 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                isCancelled
                  ? "bg-[#0F5132] hover:bg-[#0A3622] text-white"
                  : "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
              }`}
            >
              {isCancelled ? "Reopen Ride" : "Cancel This Ride"}
            </button>
          ) : isMember ? (
            <button
              type="button"
              onClick={() => onLeave(ride.id)}
              className="w-full py-3 rounded-2xl bg-stone-100 hover:bg-red-50 hover:text-red-700 text-stone-800 text-sm font-bold transition-colors cursor-pointer border border-stone-200"
            >
              Leave Ride & Free Seat
            </button>
          ) : isCancelled ? (
            <button
              type="button"
              disabled
              className="w-full py-3 rounded-2xl bg-stone-100 text-stone-400 text-sm font-bold"
            >
              Ride Cancelled
            </button>
          ) : isFull ? (
            <button
              type="button"
              disabled
              className="w-full py-3 rounded-2xl bg-stone-100 text-stone-500 text-sm font-bold"
            >
              Ride Full (4/4)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onJoin(ride.id)}
              className="w-full py-3 rounded-2xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
            >
              Join Ride & Unlock WhatsApp Contacts
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
