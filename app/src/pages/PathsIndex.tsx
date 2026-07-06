import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { PathCard } from "../components/PathCard";
import { Button } from "../components/Button";
import type { PathStatus } from "../types";
import { warmth } from "../types";

const TABS: { key: PathStatus; label: string }[] = [
  { key: "open", label: "open" },
  { key: "sealed", label: "sealed" },
  { key: "abandoned", label: "abandoned" },
];

export function PathsIndex() {
  const { data: paths, loading } = useAsync(() => api.listPaths(), []);
  const [tab, setTab] = useState<PathStatus>("open");

  if (loading || !paths) return null;

  const counts: Record<PathStatus, number> = {
    open: paths.filter((p) => p.status === "open").length,
    sealed: paths.filter((p) => p.status === "sealed").length,
    abandoned: paths.filter((p) => p.status === "abandoned").length,
  };

  let list = paths.filter((p) => p.status === tab);
  if (tab === "open") list = list.sort((a, b) => warmth(b.lastTouchedAt) - warmth(a.lastTouchedAt));
  if (tab === "sealed") list = list.sort((a, b) => +new Date(b.sealedAt!) - +new Date(a.sealedAt!));
  if (tab === "abandoned") list = list.sort((a, b) => +new Date(b.abandonedAt!) - +new Date(a.abandonedAt!));

  return (
    <div className="page-shell">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div className="mono" style={{ display: "flex", gap: 8, fontSize: 12.5 }}>
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                color: tab === t.key ? "var(--text)" : "var(--muted)",
                background: tab === t.key ? "rgba(124,92,255,0.18)" : "transparent",
                border: `1px solid ${tab === t.key ? "rgba(124,92,255,0.4)" : "var(--border-strong)"}`,
                borderRadius: 8,
                padding: "7px 14px",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: "inherit",
              }}
            >
              {t.label} {counts[t.key]}
            </button>
          ))}
        </div>
        <Link to="/paths/new">
          <Button style={{ padding: "11px 20px", fontSize: 14 }}>New path</Button>
        </Link>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 28 }}>
        {list.map((p) => (
          <PathCard key={p.id} path={p} />
        ))}
        {list.length === 0 && (
          <div className="mono" style={{ textAlign: "center", color: "var(--muted-quiet)", padding: "40px 0" }}>
            nothing here yet
          </div>
        )}
      </div>
      {tab === "open" && list.length > 1 && (
        <div className="mono" style={{ textAlign: "center", fontSize: 11, color: "var(--muted-quiet)", marginTop: 22 }}>
          the bottom of this list is literally going cold
        </div>
      )}
    </div>
  );
}
