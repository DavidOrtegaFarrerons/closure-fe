import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { LoopRing } from "../components/LoopRing";
import { AIAttributionTag } from "../components/AIAttributionTag";
import { StateChip } from "../components/StateChip";
import { ChecklistItemRow } from "../components/ChecklistItemRow";
import { AttachmentChip } from "../components/AttachmentChip";
import { Button } from "../components/Button";
import { milestoneCounts } from "../types";
import { formatDate, relativeTime } from "../lib/format";
import { lerpWarmColor } from "../lib/color";

export function PathDetail() {
  const { pathId } = useParams<{ pathId: string }>();
  const navigate = useNavigate();
  const { data: path, loading, reload } = useAsync(() => api.getPath(pathId!), [pathId]);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLElement | null>>({});
  const [splitY, setSplitY] = useState<number | null>(null);

  const currentIndex = useMemo(() => {
    if (!path) return 0;
    const idx = path.milestones.findIndex((m) => m.state === "open");
    return idx === -1 ? path.milestones.length : idx;
  }, [path]);

  useLayoutEffect(() => {
    if (!path || !containerRef.current) return;
    const targetIdx = Math.min(currentIndex, path.milestones.length - 1);
    const node = nodeRefs.current[targetIdx];
    if (node) {
      const containerTop = containerRef.current.getBoundingClientRect().top;
      const nodeTop = node.getBoundingClientRect().top + node.offsetHeight / 2;
      setSplitY(currentIndex >= path.milestones.length ? 100000 : nodeTop - containerTop);
    }
  }, [path, currentIndex]);

  if (loading || !path) return null;

  const counts = milestoneCounts(path);
  const allSealed = counts.total > 0 && counts.sealed === counts.total;

  async function toggleChecklist(itemId: string, checked: boolean) {
    await api.updateChecklistItem(itemId, { checked });
    reload();
  }

  async function handleSeal() {
    await api.sealPath(path!.id);
    navigate(`/paths/${path!.id}/seal`);
  }

  async function handleAbandon() {
    if (!confirm("Abandoning is allowed. Sealed later is better than open forever.\n\nAbandon this path?")) return;
    await api.abandonPath(path!.id);
    navigate("/paths");
  }

  return (
    <div className="wide-page">
      <div style={{ display: "flex", gap: 36, alignItems: "center", flexWrap: "wrap" }}>
        <LoopRing
          size={120}
          status={path.status === "sealed" ? "sealed" : path.status === "abandoned" ? "abandoned" : "open"}
          progress={counts.total ? counts.sealed / counts.total : 0}
          label={path.status === "open" ? `${counts.sealed}/${counts.total}` : undefined}
        />
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 className="display" style={{ margin: 0, fontWeight: 700, fontSize: 40, letterSpacing: "-0.025em", color: "var(--text)" }}>
            {path.title}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12, flexWrap: "wrap" }}>
            {path.origin === "mcp" && path.originAgent && (
              <AIAttributionTag agent={path.originAgent} date={path.originAt ? formatDate(path.originAt) : undefined} />
            )}
            <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
              created {formatDate(path.createdAt)} · last touched {relativeTime(path.lastTouchedAt)} · {counts.sealed} sealed ·{" "}
              {counts.verified} verified
            </span>
          </div>
        </div>
      </div>

      <div className="timeline" ref={containerRef} style={{ marginTop: 44 }}>
        {splitY !== null && (
          <>
            <div
              style={{
                position: "absolute",
                left: 19,
                top: 14,
                width: 3,
                height: Math.max(0, splitY - 14),
                borderRadius: 2,
                background: "linear-gradient(180deg,#7C5CFF,#C77E8E,#FF9E45)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 19,
                top: splitY,
                width: 3,
                bottom: 14,
                borderRadius: 2,
                background: "var(--border)",
              }}
            />
          </>
        )}

        {path.milestones.map((m, i) => {
          const isCurrent = i === currentIndex;
          const isPast = i < currentIndex;
          const nodeColor = isPast ? lerpWarmColor(i / Math.max(1, path.milestones.length - 1)) : isCurrent ? "var(--border-strong)" : "var(--border)";

          if (isCurrent) {
            const checklistLeft = m.checklist.filter((c) => !c.checked).length;
            return (
              <div
                key={m.id}
                style={{
                  position: "relative",
                  background: "var(--surface)",
                  border: "1px solid var(--border-strong)",
                  borderRadius: 14,
                  padding: "20px 24px",
                  marginBottom: 6,
                }}
              >
                <div
                  ref={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  className="node mono"
                  style={{
                    top: 20,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "var(--surface)",
                    border: `2.5px solid ${nodeColor}`,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9.5,
                    color: "var(--text-dim)",
                  }}
                >
                  {m.index}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Link
                    to={`/paths/${path.id}/milestones/${m.id}`}
                    className="display"
                    style={{ flex: 1, fontWeight: 600, fontSize: 20, color: "var(--text)" }}
                  >
                    {m.title}
                  </Link>
                  <StateChip state={m.state} />
                </div>
                {m.checklist.length > 0 && (
                  <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 2 }}>
                    {m.checklist.map((item) => (
                      <ChecklistItemRow
                        key={item.id}
                        item={item}
                        size={16}
                        onToggle={(checked) => toggleChecklist(item.id, checked)}
                      />
                    ))}
                  </div>
                )}
                {(m.attachments.length > 0 || m.notes) && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                    {m.attachments.map((a) => (
                      <AttachmentChip key={a.id} attachment={a} />
                    ))}
                    {m.notes && (
                      <span style={{ fontSize: 13, color: "var(--muted)", fontStyle: "italic" }}>
                        "{m.notes.split("\n")[0].replace(/\*/g, "").slice(0, 90)}
                        {m.notes.length > 90 ? "…" : ""}"
                      </span>
                    )}
                  </div>
                )}
                {checklistLeft === 0 && (
                  <div style={{ marginTop: 16 }}>
                    <Link to={`/paths/${path.id}/milestones/${m.id}`}>
                      <Button style={{ padding: "10px 18px", fontSize: 13.5 }}>Open milestone →</Button>
                    </Link>
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={m.id}
              to={`/paths/${path.id}/milestones/${m.id}`}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 20px",
                marginBottom: 6,
                opacity: isPast ? 1 : 0.7,
              }}
            >
              <span
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                className="node mono"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: "var(--ink)",
                  border: `2.5px solid ${nodeColor}`,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 9.5,
                  color: isPast ? nodeColor : "var(--muted)",
                }}
              >
                {m.index}
              </span>
              <span style={{ flex: 1, fontFamily: "var(--font-body)", fontSize: 15.5, color: isPast ? "var(--text)" : "var(--text-dim)" }}>
                {m.title}
              </span>
              <StateChip state={m.state} />
            </Link>
          );
        })}
      </div>

      {path.status === "open" && (
        <div style={{ marginTop: 24 }}>
          {allSealed && (
            <Button variant="gold" full onClick={handleSeal} style={{ marginBottom: 20 }}>
              Seal this path
            </Button>
          )}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 24,
              borderTop: "1px solid var(--border-soft)",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <span style={{ fontSize: 13, color: "var(--muted-quiet)" }}>
              Abandoning is allowed. Sealed later is better than open forever.
            </span>
            <button
              onClick={handleAbandon}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 13.5,
                color: "var(--muted)",
                textDecoration: "underline",
                textUnderlineOffset: 3,
                fontFamily: "var(--font-body)",
              }}
            >
              Abandon path
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
