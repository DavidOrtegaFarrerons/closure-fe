import { useTheme } from "../context/ThemeContext";

interface SealStampProps {
  size: number;
  className?: string;
  style?: React.CSSProperties;
}

/** The gold wax-seal glyph on its own — certificate corner, seal ceremony center, app icon. */
export function SealStamp({ size, className, style }: SealStampProps) {
  const { resolved } = useTheme();
  const sealGradId = resolved === "light" ? "grad-seal-light" : "grad-seal-dark";
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.4375;
  const embossR = size * 0.1667;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      style={{ filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.4))", ...style }}
    >
      <circle cx={cx} cy={cy} r={r} fill={`url(#${sealGradId})`} />
      <circle cx={cx} cy={cy} r={r * 0.81} fill="none" stroke="rgba(122,86,20,0.55)" strokeWidth={size * 0.021} />
      <circle cx={cx} cy={cy} r={r * 0.71} fill="none" stroke="rgba(255,240,200,0.5)" strokeWidth={size * 0.0156} />
      <circle
        cx={cx}
        cy={cy}
        r={embossR}
        fill="none"
        stroke="rgba(74,50,8,0.7)"
        strokeWidth={size * 0.052}
        strokeLinecap="round"
        strokeDasharray={`${embossR * 5.5} ${embossR * 0.75}`}
        transform={`rotate(-68 ${cx} ${cy})`}
      />
    </svg>
  );
}
