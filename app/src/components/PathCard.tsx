import { Link } from "react-router-dom";
import type { Path } from "../types";
import { daysCold, milestoneCounts, warmth } from "../types";
import { LoopRing } from "./LoopRing";
import { AIAttributionTag } from "./AIAttributionTag";
import { relativeTime, formatDate } from "../lib/format";

export function PathCard({ path }: { path: Path }) {
  const counts = milestoneCounts(path);
  const progress = counts.total ? counts.sealed / counts.total : 0;
  const w = path.status === "open" ? warmth(path.lastTouchedAt) : 1;
  const cold = path.status === "open" ? daysCold(path.lastTouchedAt) : 0;
  const cooling = path.status === "open" && cold > 7;

  return (
    <Link
      to={`/paths/${path.id}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        background: path.status === "sealed" ? "var(--surface)" : cooling ? "var(--surface-cold)" : "var(--surface)",
        border: `1px solid ${path.status === "sealed" ? "rgba(232,184,75,0.22)" : "var(--border)"}`,
        borderRadius: 14,
        padding: "20px 26px",
        opacity: path.status === "open" ? 0.6 + w * 0.4 : 1,
      }}
    >
      <LoopRing
        size={48}
        status={path.status === "open" ? "open" : path.status === "sealed" ? "sealed" : "abandoned"}
        progress={progress}
        warmth={w}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            className="display"
            style={{
              fontWeight: 600,
              fontSize: 21,
              letterSpacing: "-0.015em",
              color: path.status === "open" && cooling ? "var(--text-dim)" : "var(--text)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {path.title}
          </div>
          {path.origin === "mcp" && path.originAgent && <AIAttributionTag agent={path.originAgent} compact />}
        </div>
        <div className="mono" style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
          {path.status === "sealed" && `sealed ${formatDate(path.sealedAt!)} · ${counts.total}/${counts.total} · ${counts.verified} verified`}
          {path.status === "abandoned" && `abandoned ${formatDate(path.abandonedAt!)}`}
          {path.status === "open" &&
            `${counts.sealed}/${counts.total} · last touched ${relativeTime(path.lastTouchedAt)}${cooling ? " · cooling" : ""}`}
        </div>
      </div>
      {path.status === "open" && (
        <div style={{ width: 80, height: 3, borderRadius: 2, background: "var(--border)", position: "relative", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: `${progress * 100}%`,
              background: w >= 0.5 ? "var(--grad-warm)" : "var(--muted)",
            }}
          />
        </div>
      )}
      {path.status === "sealed" && (
        <span
          className="mono"
          style={{ fontSize: 11, color: "var(--seal)", border: "1px solid rgba(232,184,75,0.35)", borderRadius: 6, padding: "3px 8px" }}
        >
          sealed
        </span>
      )}
    </Link>
  );
}
