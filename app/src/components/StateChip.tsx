import type { MilestoneState } from "../types";

const ICONS: Record<Exclude<MilestoneState, "open">, React.ReactNode> = {
  verified: (
    <svg width="12" height="13" viewBox="0 0 12 13">
      <path d="M6 0.5 L11 2.5 V6.5 C11 9.5 8.8 11.6 6 12.5 C3.2 11.6 1 9.5 1 6.5 V2.5 Z" fill="none" stroke="var(--mint)" strokeWidth="1.2" />
      <path d="M3.8 6.4 L5.4 8 L8.4 4.8" fill="none" stroke="var(--mint)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  checked: (
    <svg width="11" height="9" viewBox="0 0 11 9">
      <path d="M1 4.5 L4 7.5 L10 1" fill="none" stroke="var(--mint)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export function StateChip({ state }: { state: MilestoneState }) {
  if (state === "open") {
    return (
      <span
        className="mono"
        style={{
          fontSize: 11,
          color: "var(--muted)",
          border: "1px solid var(--border-strong)",
          borderRadius: 6,
          padding: "3px 9px",
        }}
      >
        open
      </span>
    );
  }
  return (
    <span
      className="mono"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 11,
        color: "var(--mint)",
        background: state === "verified" ? "rgba(91,216,166,0.1)" : "transparent",
        border: `1px solid rgba(91,216,166,${state === "verified" ? 0.3 : 0.25})`,
        borderRadius: 6,
        padding: "3px 9px",
      }}
    >
      {ICONS[state]}
      {state}
    </span>
  );
}
