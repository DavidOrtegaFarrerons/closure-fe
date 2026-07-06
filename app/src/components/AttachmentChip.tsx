import type { Attachment } from "../types";

function FileIcon() {
  return (
    <svg width="12" height="14" viewBox="0 0 12 14">
      <path d="M1 1 h7 l3 3 v9 h-10 z" fill="none" stroke="var(--muted)" strokeWidth="1.2" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13">
      <circle cx="6.5" cy="6.5" r="5" fill="none" stroke="var(--muted)" strokeWidth="1.2" />
      <path
        d="M2 6.5 h9 M6.5 2 c2.5 2.5 2.5 6.5 0 9 c-2.5 -2.5 -2.5 -6.5 0 -9"
        fill="none"
        stroke="var(--muted)"
        strokeWidth="1"
      />
    </svg>
  );
}

export function AttachmentChip({ attachment, onRemove }: { attachment: Attachment; onRemove?: () => void }) {
  return (
    <span
      className="mono"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontSize: 12,
        color: "var(--text)",
        background: "var(--surface)",
        border: "1px solid var(--border-strong)",
        borderRadius: 8,
        padding: "7px 12px",
      }}
    >
      {attachment.type === "file" ? <FileIcon /> : <LinkIcon />}
      {attachment.name}
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={`Remove ${attachment.name}`}
          style={{ background: "none", border: "none", color: "var(--muted-quiet)", cursor: "pointer", padding: 0, fontSize: 11 }}
        >
          ✕
        </button>
      )}
    </span>
  );
}
