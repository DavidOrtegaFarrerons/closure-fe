export function VerdictBanner({ passed, children }: { passed: boolean; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: passed ? "rgba(91,216,166,0.08)" : "var(--border-soft)",
        border: `1px solid ${passed ? "rgba(91,216,166,0.3)" : "var(--border-strong)"}`,
        borderRadius: 10,
        padding: "14px 18px",
      }}
    >
      {passed && (
        <svg width="16" height="17" viewBox="0 0 12 13" style={{ flex: "none" }}>
          <path d="M6 0.5 L11 2.5 V6.5 C11 9.5 8.8 11.6 6 12.5 C3.2 11.6 1 9.5 1 6.5 V2.5 Z" fill="none" stroke="var(--mint)" strokeWidth="1.2" />
          <path d="M3.8 6.4 L5.4 8 L8.4 4.8" fill="none" stroke="var(--mint)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span style={{ fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 14, color: passed ? "var(--mint)" : "var(--text-dim)" }}>
        {children}
      </span>
    </div>
  );
}
