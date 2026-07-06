import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { Button } from "../components/Button";
import { useTheme } from "../context/ThemeContext";
import { milestoneCounts } from "../types";

const R = 124;
const CIRC = 2 * Math.PI * R;
const TRACK = CIRC * 0.88;

export function SealCeremony() {
  const { pathId } = useParams<{ pathId: string }>();
  const navigate = useNavigate();
  const { data: path, loading } = useAsync(() => api.getPath(pathId!), [pathId]);
  const { resolved } = useTheme();
  const [revealed, setRevealed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setRevealed(true);
      return;
    }
    timer.current = setTimeout(() => setRevealed(true), 2500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (loading || !path) return null;
  const counts = milestoneCounts(path);
  const durationDays = Math.max(1, Math.round((+new Date(path.sealedAt ?? Date.now()) - +new Date(path.createdAt)) / 86400000));
  const warmGrad = resolved === "light" ? "grad-warm-light" : "grad-warm-dark";
  const sealGrad = resolved === "light" ? "grad-seal-light" : "grad-seal-dark";

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "56px 24px",
        background:
          "radial-gradient(ellipse 60% 50% at 50% 38%, rgba(124,92,255,0.08), transparent 70%), var(--ink)",
      }}
      onClick={() => setRevealed(true)}
    >
      {!revealed && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setRevealed(true);
          }}
          className="mono"
          style={{
            position: "absolute",
            top: 24,
            right: 32,
            background: "none",
            border: "none",
            color: "var(--muted-quiet)",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          skip
        </button>
      )}
      <div style={{ position: "relative", width: 280, height: 280 }}>
        <svg width="280" height="280" viewBox="0 0 280 280" style={{ position: "absolute", inset: 0 }}>
          <circle
            cx="140"
            cy="140"
            r={R}
            fill="none"
            stroke="var(--border)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${TRACK} ${CIRC * 3}`}
            transform="rotate(-68 140 140)"
          />
          <circle
            cx="140"
            cy="140"
            r={R}
            fill="none"
            stroke={`url(#${warmGrad})`}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={revealed ? `${CIRC} 0` : `${TRACK * 0.9} ${CIRC * 3}`}
            transform="rotate(-68 140 140)"
            style={{
              animation: revealed ? undefined : "ringClose 0.9s cubic-bezier(0.6,0,0.3,1) 0.4s forwards",
              transition: "stroke-dasharray 0.3s",
            }}
          />
          <circle
            cx="140"
            cy="140"
            r={R}
            fill="none"
            stroke="var(--seal)"
            strokeWidth="14"
            style={{
              opacity: revealed ? 0.95 : 0,
              animation: revealed ? undefined : "goldIn 0.7s ease-out 1.3s forwards",
              filter: "drop-shadow(0 0 18px rgba(232,184,75,0.45))",
            }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: revealed ? 1 : 0,
            transform: revealed ? "scale(1)" : undefined,
            animation: revealed ? undefined : "stampIn 0.55s cubic-bezier(0.34,1.4,0.5,1) 1.75s forwards",
          }}
        >
          <svg width="112" height="112" viewBox="0 0 96 96" style={{ filter: "drop-shadow(0 10px 22px rgba(0,0,0,0.5))" }}>
            <circle cx="48" cy="48" r="42" fill={`url(#${sealGrad})`} />
            <circle cx="48" cy="48" r="34" fill="none" stroke="rgba(122,86,20,0.55)" strokeWidth="2" />
            <circle cx="48" cy="48" r="30" fill="none" stroke="rgba(255,240,200,0.5)" strokeWidth="1.5" />
            <circle
              cx="48"
              cy="48"
              r="16"
              fill="none"
              stroke="rgba(74,50,8,0.7)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="88.5 12.1"
              transform="rotate(-68 48 48)"
            />
          </svg>
        </div>
      </div>

      <div
        style={{
          textAlign: "center",
          marginTop: 44,
          opacity: revealed ? 1 : 0,
          transform: revealed ? "translateY(0)" : undefined,
          animation: revealed ? undefined : "riseIn 0.5s ease-out 2.1s forwards",
        }}
      >
        <div className="mono" style={{ fontSize: 12, color: "var(--seal)", letterSpacing: "0.14em" }}>
          SEALED
        </div>
        <div className="display" style={{ fontWeight: 700, fontSize: 40, letterSpacing: "-0.025em", color: "var(--text)", marginTop: 10 }}>
          {path.title}
        </div>
        <div className="mono" style={{ fontSize: 13, color: "var(--muted)", marginTop: 14 }}>
          {durationDays} days · {counts.total} milestones · {counts.verified} verified
        </div>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 36, flexWrap: "wrap" }}>
          <Button variant="gold" onClick={() => navigate(`/paths/${path.id}/certificate`)}>
            Get certificate (PDF)
          </Button>
          <Button variant="secondary" onClick={() => navigate("/vault")}>
            To the Vault
          </Button>
        </div>
      </div>
    </div>
  );
}
