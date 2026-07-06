import { useState } from "react";
import type { ChecklistItem } from "../types";

function CheckGlyph() {
  return (
    <svg width="10" height="8" viewBox="0 0 11 9">
      <path d="M1 4.5 L4 7.5 L10 1" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChecklistItemRow({
  item,
  onToggle,
  size = 18,
}: {
  item: ChecklistItem;
  onToggle: (checked: boolean) => void;
  size?: number;
}) {
  const [popping, setPopping] = useState(false);

  const handleClick = () => {
    const next = !item.checked;
    onToggle(next);
    if (next) {
      setPopping(true);
      setTimeout(() => setPopping(false), 220);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", minHeight: 26 }}>
      <span
        role="checkbox"
        aria-checked={item.checked}
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => e.key === "Enter" && handleClick()}
        style={{
          position: "relative",
          width: size,
          height: size,
          flex: "none",
          borderRadius: size * 0.28,
          background: item.checked ? "var(--mint)" : "transparent",
          border: item.checked ? "none" : "1.5px solid var(--border-strong)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          animation: popping ? "snapTick 0.2s ease-out" : undefined,
        }}
      >
        {item.checked && <CheckGlyph />}
        {popping && (
          <span
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "var(--mint)",
              animation: "particlePop 0.25s ease-out forwards",
              pointerEvents: "none",
            }}
          />
        )}
      </span>
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 14,
          color: item.checked ? "var(--muted)" : "var(--text)",
          textDecoration: item.checked ? "line-through" : "none",
        }}
      >
        {item.text}
      </span>
    </div>
  );
}
