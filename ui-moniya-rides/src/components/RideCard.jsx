import {
  formatDateShort,
  formatNaira,
  formatTime12h,
  getFarePerPerson,
  getInitials,
  getRideSeatsTaken,
} from "../lib/config";
import {
  ClockIcon,
  LockIcon,
  LuggageIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TrainIcon,
  UnlockIcon,
} from "./Icons";

export function RideCard({ ride, creator, currentUserId, onOpen, onQuickJoin }) {
  const seatsTaken = getRideSeatsTaken(ride);
  const seatsLeft = Math.max(0, ride.maxRiders - seatsTaken);
  const isMember = currentUserId ? ride.members.includes(currentUserId) : false;
  const isCreator = currentUserId ? ride.creatorId === currentUserId : false;
  const isFull = seatsTaken >= ride.maxRiders || ride.status === "full";
  const isCancelled = ride.status === "cancelled";

  // Show estimated split if current user joins (or if already full, split across maxRiders)
  const projectedRiders = isMember
    ? seatsTaken
    : Math.min(ride.maxRiders, seatsTaken + 1);
  const splitEstimate = getFarePerPerson(ride.estimatedFare, projectedRiders);

  return (
    <article
      onClick={() => onOpen(ride.id)}
      className={`group bg-white rounded-2xl border transition-all cursor-pointer p-4 flex flex-col gap-3.5 ${
        isCancelled
          ? "border-stone-200 opacity-65"
          : isMember
            ? "border-emerald-300 ring-1 ring-emerald-200/70 shadow-xs hover:shadow-md"
            : "border-stone-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md"
      }`}
    >
      {/* Top Row: Date/Time + Seat Status Pill */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#0F5132] text-white text-xs font-bold tracking-tight">
            {formatDateShort(ride.departureDate)}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-stone-900">
            <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
            {formatTime12h(ride.departureTime)}
          </span>
        </div>

        {isCancelled ? (
          <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-bold">
            Cancelled
          </span>
        ) : isFull ? (
          <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-600 border border-stone-200 text-xs font-bold">
            Full · {seatsTaken}/{ride.maxRiders}
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
            {seatsLeft} {seatsLeft === 1 ? "seat" : "seats"} left
          </span>
        )}
      </div>

      {/* Route: Pickup -> Moniya */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-stone-900 font-bold text-[15px] leading-snug">
          <MapPinIcon className="w-4 h-4 text-[#0F5132] shrink-0" />
          <span className="truncate">{ride.pickupSpot}</span>
          <span className="text-stone-400 font-normal">→</span>
          <span className="text-[#0F5132] shrink-0">Moniya</span>
        </div>
        {ride.trainTarget && (
          <div className="flex items-center gap-1.5 text-xs text-stone-500 pl-0.5">
            <TrainIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span className="truncate">{ride.trainTarget}</span>
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {ride.femaleOnly && (
          <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold">
            Female riders only
          </span>
        )}
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
            ride.hasLuggageSpace
              ? "bg-stone-50 text-stone-700 border-stone-200"
              : "bg-orange-50 text-orange-700 border-orange-200"
          }`}
        >
          <LuggageIcon className="w-3 h-3" />
          {ride.hasLuggageSpace ? "Luggage OK" : "Light bags only"}
        </span>
        {ride.extraTaken > 0 && (
          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
            +{ride.extraTaken} friend with host
          </span>
        )}
      </div>

      {/* 4-Seat Visual Meter + Fare Split */}
      <div className="flex items-center justify-between gap-2 bg-stone-50 rounded-xl px-3 py-2 border border-stone-200/70">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1" aria-label={`${seatsTaken} of ${ride.maxRiders} seats taken`}>
            {Array.from({ length: ride.maxRiders }).map((_, i) => (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                  i < seatsTaken
                    ? isMember
                      ? "bg-[#0F5132] border-[#0F5132]"
                      : "bg-emerald-700 border-emerald-700"
                    : "bg-white border-stone-300"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-bold text-stone-700">
            {seatsTaken}/{ride.maxRiders} riders
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs font-extrabold text-[#0F5132]">
            ~{formatNaira(splitEstimate)}
          </span>
          <span className="text-[11px] text-stone-500"> /person</span>
        </div>
      </div>

      {/* Footer: Host + Action */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#0F5132] font-bold text-xs flex items-center justify-center shrink-0">
            {getInitials(creator?.fullName)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-xs font-bold text-stone-900 truncate">
              <span className="truncate">
                {isCreator ? "You (Host)" : creator?.fullName?.split(" ")[0] || "UI Student"}
              </span>
              {creator?.verified && (
                <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              )}
            </div>
            <div className="text-[11px] text-stone-500 truncate">
              {creator?.hallOfResidence || creator?.department || "UI Student"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isMember ? (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200 text-xs font-bold">
              <UnlockIcon className="w-3.5 h-3.5" />
              Contacts Open
            </span>
          ) : isCancelled || isFull ? (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-100 text-stone-600 text-xs font-semibold">
              Details
            </span>
          ) : (
            <>
              <span
                className="hidden sm:inline-flex items-center text-stone-400"
                title="Join to unlock WhatsApp numbers"
              >
                <LockIcon className="w-3.5 h-3.5" />
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickJoin(ride.id);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#0F5132] hover:bg-[#0A3622] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Join Seat
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
