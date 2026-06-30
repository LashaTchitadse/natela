interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

const SIZES = {
  sm: { icon: 32, text: "text-lg" },
  md: { icon: 48, text: "text-2xl" },
  lg: { icon: 72, text: "text-4xl" },
} as const;

export default function Logo({
  size = "md",
  showText = true,
  className = "",
}: LogoProps) {
  const s = SIZES[size];

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="ნათელა"
      >
        <defs>
          <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5e6c8" />
            <stop offset="30%" stopColor="#d4a853" />
            <stop offset="70%" stopColor="#b8943e" />
            <stop offset="100%" stopColor="#d4a853" />
          </linearGradient>
          <linearGradient id="gold-dim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b8943e" />
            <stop offset="100%" stopColor="#8a6f2e" />
          </linearGradient>
        </defs>

        {/* ორთქლი */}
        <g opacity="0.4">
          <path
            d="M30 24 Q30 18 32 14"
            stroke="url(#gold-grad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            className="steam-line"
          />
          <path
            d="M36 22 Q36 16 35 12"
            stroke="url(#gold-grad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            className="steam-line"
          />
          <path
            d="M42 24 Q42 18 40 14"
            stroke="url(#gold-grad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            className="steam-line"
          />
        </g>

        {/* ფინჯანი */}
        <path
          d="M16 30 h40 l-4 26 a4 4 0 01-4 4 h-24 a4 4 0 01-4-4 Z"
          stroke="url(#gold-grad)"
          strokeWidth="2"
          fill="none"
        />

        {/* ფინჯნის ყური */}
        <path
          d="M56 34 a8 8 0 010 16 h-2"
          stroke="url(#gold-grad)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* ლანგარი (saucer) */}
        <ellipse
          cx="36"
          cy="62"
          rx="24"
          ry="4"
          stroke="url(#gold-dim)"
          strokeWidth="1.5"
          fill="none"
        />

        {/* მთვარის ნამგალი ფინჯანში */}
        <path
          d="M32 38 a7 7 0 1010 0 a5 5 0 00-10 0"
          fill="url(#gold-grad)"
          opacity="0.6"
        />
      </svg>

      {showText && (
        <span
          className={`${s.text} font-[family-name:var(--font-noto-serif-georgian)] font-semibold tracking-wide`}
          style={{ color: "var(--n-gold)" }}
        >
          ნათელა
        </span>
      )}
    </div>
  );
}
