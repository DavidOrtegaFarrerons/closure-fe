import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { LoopRing } from "../components/LoopRing";
import { milestoneCounts } from "../types";
import { formatDate } from "../lib/format";

export function Vault() {
  const { data, loading } = useAsync(() => api.getVault(), []);
  const [showAbandoned, setShowAbandoned] = useState(false);

  if (loading || !data) return null;

  return (
    <div className="vault-page" style={{ padding: "64px 40px 72px" }}>
      <div className="mono" style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", letterSpacing: "0.16em" }}>
        THE VAULT · {data.sealed.length} SEALED
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "56px 40px",
          marginTop: 56,
          maxWidth: 900,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        {data.sealed.map((p) => {
          const counts = milestoneCounts(p);
          return (
            <Link key={p.id} to={`/paths/${p.id}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <LoopRing size={128} status="sealed" />
              <div style={{ textAlign: "center" }}>
                <div className="display" style={{ fontWeight: 600, fontSize: 18, letterSpacing: "-0.01em", color: "var(--text)" }}>
                  {p.title}
                </div>
                <div className="mono" style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 6 }}>
                  {formatDate(p.sealedAt!)} · {counts.total}/{counts.total} · {counts.verified} verified
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {data.abandoned.length > 0 && (
        <div style={{ marginTop: 72, borderTop: "1px solid var(--border-soft)", paddingTop: 24, maxWidth: 900, marginLeft: "auto", marginRight: "auto" }}>
          <button
            onClick={() => setShowAbandoned((s) => !s)}
            className="mono"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 11.5,
              color: "var(--muted-quiet)",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            <svg width="9" height="6" viewBox="0 0 9 6" style={{ transform: showAbandoned ? "rotate(180deg)" : undefined }}>
              <path d="M1 1 L4.5 4.5 L8 1" fill="none" stroke="var(--muted-quiet)" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            ABANDONED · {data.abandoned.length}
          </button>
          {showAbandoned && (
            <div style={{ display: "flex", gap: 32, marginTop: 20, opacity: 0.55, flexWrap: "wrap" }}>
              {data.abandoned.map((p) => (
                <Link key={p.id} to={`/paths/${p.id}`} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <LoopRing size={40} status="abandoned" />
                  <div>
                    <div style={{ fontSize: 14, color: "var(--text-dim)" }}>{p.title}</div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                      abandoned {formatDate(p.abandonedAt!)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
