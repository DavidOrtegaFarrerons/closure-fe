import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "gold" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  full?: boolean;
}

const base: React.CSSProperties = {
  border: "none",
  borderRadius: 10,
  fontFamily: "var(--font-body)",
  fontWeight: 700,
  fontSize: 15,
  padding: "15px 28px",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 9,
};

const variants: Record<Variant, React.CSSProperties> = {
  primary: { background: "var(--violet)", color: "#fff", boxShadow: "0 4px 18px rgba(124,92,255,0.35)" },
  secondary: { background: "var(--border-soft)", color: "var(--text)", border: "1px solid var(--border-strong)" },
  gold: { background: "var(--grad-seal-btn)", color: "#2A1F05", boxShadow: "0 6px 22px rgba(232,184,75,0.3)" },
  ghost: { background: "transparent", color: "var(--muted)", border: "1px solid var(--border-strong)" },
  danger: { background: "transparent", color: "var(--alert)", border: "1px solid rgba(255,107,107,0.35)" },
};

export function Button({ variant = "primary", full, style, disabled, ...props }: ButtonProps) {
  return (
    <button
      disabled={disabled}
      style={{
        ...base,
        ...variants[variant],
        width: full ? "100%" : undefined,
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        ...style,
      }}
      {...props}
    />
  );
}
