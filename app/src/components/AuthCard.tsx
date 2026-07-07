import type { ReactNode } from "react";
import { LoopRing } from "./LoopRing";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        background: "var(--ink)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 40 }}>
          <LoopRing size={28} status="open" progress={0.6} warmth={1} />
          <span className="display" style={{ fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em", color: "var(--text)" }}>
            Closure
          </span>
        </div>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 18,
            padding: "40px 36px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div
            className="display"
            style={{ fontWeight: 700, fontSize: 26, letterSpacing: "-0.02em", color: "var(--text)", textAlign: "center" }}
          >
            {title}
          </div>
          <div style={{ fontSize: 14, color: "var(--muted)", textAlign: "center", marginTop: 8, marginBottom: 32, lineHeight: 1.5 }}>
            {subtitle}
          </div>
          {children}
        </div>
        <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--muted)" }}>{footer}</div>
      </div>
    </div>
  );
}
