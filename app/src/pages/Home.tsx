import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { LoopRing } from "../components/LoopRing";
import { MomentumBar } from "../components/MomentumBar";
import { Button } from "../components/Button";
import { daysCold, warmth } from "../types";
import { relativeTime } from "../lib/format";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Morning";
  if (h < 18) return "Afternoon";
  return "Evening";
}

export function Home() {
  const home = useAsync(() => api.getHome(), []);
  const profile = useAsync(() => api.getProfile(), []);

  if (home.loading || profile.loading) return null;
  if (!home.data || !profile.data) return null;

  const { nextUp, cooling, momentum } = home.data;

  if (!nextUp) {
    return (
      <div
        style={{
          minHeight: "70vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "64px 0",
          textAlign: "center",
        }}
      >
        <LoopRing size={160} status="spin" />
        <div className="display" style={{ fontWeight: 700, fontSize: 34, letterSpacing: "-0.02em", color: "var(--text)", marginTop: 40 }}>
          Nothing open. Suspicious.
        </div>
        <div style={{ fontSize: 15, color: "var(--muted)", marginTop: 14, maxWidth: 440, lineHeight: 1.6 }}>
          Start a path here, or ask Claude to capture one mid-conversation — connected agents can file roadmaps straight into
          Closure.
        </div>
        <Link to="/paths/new">
          <Button style={{ marginTop: 30 }}>New path</Button>
        </Link>
      </div>
    );
  }

  const { path, milestone } = nextUp;
  const checklistLeft = milestone.checklist.filter((c) => !c.checked).length;
  const w = warmth(path.lastTouchedAt);

  return (
    <div className="page-shell">
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 40, flexWrap: "wrap" }}>
        <div className="display" style={{ fontWeight: 600, fontSize: 28, letterSpacing: "-0.02em", color: "var(--text)" }}>
          {greeting()}, {profile.data.name}.
        </div>
        <div style={{ width: 300, maxWidth: "100%" }}>
          <MomentumBar values={momentum} height={26} />
        </div>
      </div>

      <div
        style={{
          marginTop: 36,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 18,
          padding: "40px 44px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
          <LoopRing
            size={48}
            status="open"
            progress={path.milestones.filter((m) => m.state !== "open").length / path.milestones.length}
            warmth={w}
          />
          <div style={{ flex: 1, minWidth: 260 }}>
            <div className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
              {path.title} · milestone {milestone.index}/{path.milestones.length}
            </div>
            <div
              className="display"
              style={{ fontWeight: 700, fontSize: 40, lineHeight: 1.08, letterSpacing: "-0.025em", color: "var(--text)", marginTop: 8 }}
            >
              {milestone.title}
            </div>
            <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 10 }}>
              {checklistLeft > 0 ? `${checklistLeft} checklist item${checklistLeft === 1 ? "" : "s"} left · ` : ""}
              last touched {relativeTime(path.lastTouchedAt)}
            </div>
          </div>
          <Link to={`/paths/${path.id}/milestones/${milestone.id}`}>
            <Button>Continue</Button>
          </Link>
        </div>
      </div>

      {cooling.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <div className="mono" style={{ fontSize: 11.5, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 16 }}>
            COOLING DOWN
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {cooling.map((p) => {
              const counts = p.milestones.filter((m) => m.state !== "open").length;
              const cold = daysCold(p.lastTouchedAt);
              return (
                <Link
                  key={p.id}
                  to={`/paths/${p.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    background: "var(--surface-quiet)",
                    border: "1px solid var(--border-soft)",
                    borderRadius: 12,
                    padding: "14px 18px",
                    opacity: 0.65 + (1 - warmth(p.lastTouchedAt)) * 0,
                  }}
                >
                  <LoopRing size={36} status="open" progress={counts / p.milestones.length} warmth={warmth(p.lastTouchedAt)} />
                  <div>
                    <div style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, color: "var(--text-dim)" }}>
                      {p.title}
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
                      {counts}/{p.milestones.length} · {cold}d cold
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
