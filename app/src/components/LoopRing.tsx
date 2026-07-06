import { useTheme } from "../context/ThemeContext";

export type LoopRingStatus = "open" | "sealed" | "abandoned" | "spin";

interface LoopRingProps {
  size: number;
  status: LoopRingStatus;
  /** Fraction of milestones sealed, 0..1. Only meaningful for status="open". */
  progress?: number;
  /** 1 = fully warm/active, 0 = fully cooled. Only meaningful for status="open". */
  warmth?: number;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

function strokeWidthFor(size: number): number {
  if (size <= 24) return size * 0.125;
  if (size <= 60) return size * 0.083;
  if (size <= 170) return size * 0.0667;
  return size * 0.05;
}

export function LoopRing({ size, status, progress = 0, warmth = 1, label, className, style }: LoopRingProps) {
  const { resolved } = useTheme();
  const warmGradId = resolved === "light" ? "grad-warm-light" : "grad-warm-dark";
  const sealGradId = resolved === "light" ? "grad-seal-light" : "grad-seal-dark";

  const sw = strokeWidthFor(size);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - sw * 1.15;
  const circumference = 2 * Math.PI * r;
  const gapFrac = 0.12;
  const trackLen = circumference * (1 - gapFrac);
  const bigGap = circumference * 3;
  const rotate = `rotate(-68 ${cx} ${cy})`;

  if (status === "spin") {
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={className}
        style={{ animation: "spinSlow 14s linear infinite", ...style }}
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={`url(#${warmGradId})`}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={`${trackLen} ${bigGap}`}
          strokeDashoffset={trackLen * 0.08}
          transform={rotate}
          opacity={0.85}
        />
      </svg>
    );
  }

  if (status === "abandoned") {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} style={style}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--muted)"
          strokeOpacity={0.45}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={`${sw * 0.75} ${sw * 1.25}`}
          transform={rotate}
        />
      </svg>
    );
  }

  if (status === "sealed") {
    const sealR = size * 0.22;
    const detailed = size >= 90;
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={className}
        style={{ filter: size >= 60 ? "drop-shadow(0 6px 16px rgba(0,0,0,0.35))" : undefined, ...style }}
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--seal)" strokeWidth={sw} />
        <circle cx={cx} cy={cy} r={sealR} fill={`url(#${sealGradId})`} />
        {detailed && (
          <circle
            cx={cx}
            cy={cy}
            r={sealR * 0.62}
            fill="none"
            stroke="rgba(74,50,8,0.65)"
            strokeWidth={sealR * 0.19}
            strokeLinecap="round"
            strokeDasharray={`${sealR * 3.4} ${sealR * 0.46}`}
            transform={rotate}
          />
        )}
      </svg>
    );
  }

  // status === "open"
  const active = warmth >= 0.5;
  const strokeOpacity = 0.55 + warmth * 0.45;
  const dashOffset = trackLen * (1 - Math.max(0, Math.min(1, progress)));
  const glow = active ? `drop-shadow(0 0 ${size * 0.09}px rgba(124,92,255,0.32))` : undefined;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} style={{ filter: glow, ...style }}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--border)"
        strokeWidth={sw}
        strokeLinecap="round"
        strokeDasharray={`${trackLen} ${bigGap}`}
        transform={rotate}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={active ? `url(#${warmGradId})` : "var(--muted)"}
        strokeOpacity={active ? 1 : strokeOpacity}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeDasharray={`${trackLen} ${bigGap}`}
        strokeDashoffset={dashOffset}
        transform={rotate}
        style={{ transition: "stroke-dashoffset 0.4s ease-out" }}
      />
      {label && (
        <text
          x={cx}
          y={cy + size * 0.05}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize={size * 0.14}
          fill="var(--text)"
        >
          {label}
        </text>
      )}
    </svg>
  );
}
