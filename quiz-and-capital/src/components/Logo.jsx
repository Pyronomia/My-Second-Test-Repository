export function Logo({ size = "md", showTagline = false, className = "" }) {
  const sizes = {
    sm: { icon: "w-9 h-9", text: "text-xl", amp: "text-sm px-1.5 py-0.5" },
    md: { icon: "w-11 h-11", text: "text-2xl", amp: "text-base px-1.5 py-0.5" },
    lg: { icon: "w-14 h-14", text: "text-4xl sm:text-5xl", amp: "text-2xl sm:text-3xl px-2.5 py-0.5" },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${s.icon} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="qcPinGrad" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#14213D" />
          </linearGradient>
          <linearGradient id="qcGoldGrad" x1="18" y1="12" x2="46" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <path
          d="M32 4C18.745 4 8 14.52 8 27.5C8 42.4 25.9 56.6 30.35 59.86C31.34 60.58 32.66 60.58 33.65 59.86C38.1 56.6 56 42.4 56 27.5C56 14.52 45.255 4 32 4Z"
          fill="url(#qcPinGrad)"
        />
        <circle cx="32" cy="27" r="16.5" fill="#F7F3EA" stroke="#F59E0B" strokeWidth="2.5" />
        <ellipse cx="32" cy="27" rx="8.5" ry="16" stroke="#2563EB" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M16 27H48" stroke="#2563EB" strokeOpacity="0.22" strokeWidth="1.5" />
        <path
          d="M18.5 19.5C22.5 21.8 27 22.8 32 22.8C37 22.8 41.5 21.8 45.5 19.5"
          stroke="#2563EB"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
        <path
          d="M18.5 34.5C22.5 32.2 27 31.2 32 31.2C37 31.2 41.5 32.2 45.5 34.5"
          stroke="#2563EB"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
        <text
          x="32"
          y="34.5"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="800"
          fontSize="23"
          fill="#14213D"
        >
          &amp;
        </text>
        <path
          d="M47 10L48.4 13.6L52 15L48.4 16.4L47 20L45.6 16.4L42 15L45.6 13.6L47 10Z"
          fill="url(#qcGoldGrad)"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-tight text-[#14213D] flex items-center gap-1 ${s.text}`}>
          <span>Quiz</span>
          <span
            className={`inline-flex items-center justify-center rounded-lg bg-[#F59E0B] text-[#14213D] font-serif font-black -rotate-6 shadow-[0_2px_0_#B45309] leading-none ${s.amp}`}
          >
            &amp;
          </span>
          <span className="text-[#2563EB]">Capital</span>
        </span>
        {showTagline && (
          <span className="text-xs font-semibold tracking-wider uppercase text-[#14213D]/55 mt-1.5">
            World Geography Challenge
          </span>
        )}
      </div>
    </div>
  );
}
