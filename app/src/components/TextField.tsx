import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function TextField({ label, style, ...props }: TextFieldProps) {
  return (
    <label style={{ display: "block", marginBottom: 18 }}>
      <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 8 }}>
        {label.toUpperCase()}
      </div>
      <input
        {...props}
        style={{
          width: "100%",
          background: "var(--ink)",
          border: "1px solid var(--border-strong)",
          borderRadius: 8,
          padding: "12px 16px",
          fontSize: 14.5,
          color: "var(--text)",
          outline: "none",
          fontFamily: "var(--font-body)",
          ...style,
        }}
      />
    </label>
  );
}
