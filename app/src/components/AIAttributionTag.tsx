export function AIAttributionTag({ agent, date, compact }: { agent: string; date?: string | null; compact?: boolean }) {
  return (
    <span
      className="mono"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: compact ? 10.5 : 11.5,
        color: "var(--violet-soft)",
        background: "rgba(124,92,255,0.1)",
        border: "1px solid rgba(124,92,255,0.3)",
        borderRadius: 7,
        padding: compact ? "3px 8px" : "5px 10px",
        whiteSpace: "nowrap",
      }}
    >
      ⌁ {compact ? agent : `created by ${agent}`}
      {date ? ` · ${date}` : ""}
    </span>
  );
}
