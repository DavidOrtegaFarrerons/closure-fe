import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { Button } from "../components/Button";
import { formatDate } from "../lib/format";

interface DraftMilestone {
  key: string;
  title: string;
}

let localKey = 0;
const nextKey = () => `local_${localKey++}`;

export function CreatePath() {
  const navigate = useNavigate();
  const { data: drafts, loading } = useAsync(() => api.listDrafts(), []);
  const [mode, setMode] = useState<"manual" | "import">("manual");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [milestones, setMilestones] = useState<DraftMilestone[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);

  const draft = drafts?.[0];

  useEffect(() => {
    if (draft && !activeDraftId) {
      setMode("import");
      setActiveDraftId(draft.id);
      setTitle(draft.title);
      setDescription(draft.description);
      setMilestones(draft.milestones.map((m) => ({ key: m.id, title: m.title })));
    }
  }, [draft, activeDraftId]);

  if (loading) return null;

  function switchMode(next: "manual" | "import") {
    setMode(next);
    if (next === "manual" && !activeDraftId) {
      setTitle("");
      setDescription("");
      setMilestones([]);
    }
  }

  function addMilestone() {
    setMilestones((ms) => [...ms, { key: nextKey(), title: "" }]);
  }

  function updateMilestone(key: string, value: string) {
    setMilestones((ms) => ms.map((m) => (m.key === key ? { ...m, title: value } : m)));
  }

  function removeMilestone(key: string) {
    setMilestones((ms) => ms.filter((m) => m.key !== key));
  }

  function reorder(from: number, to: number) {
    setMilestones((ms) => {
      const copy = [...ms];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  }

  async function handleCreate() {
    const input = {
      title: title.trim() || "Untitled path",
      description: description.trim(),
      milestones: milestones.filter((m) => m.title.trim()).map((m) => ({ title: m.title.trim() })),
    };
    const path = activeDraftId ? await api.confirmDraft(activeDraftId, input) : await api.createPath(input);
    navigate(`/paths/${path.id}`);
  }

  async function handleDiscardDraft() {
    if (activeDraftId) await api.discardDraft(activeDraftId);
    setActiveDraftId(null);
    setMode("manual");
    setTitle("");
    setDescription("");
    setMilestones([]);
  }

  return (
    <div className="wide-page" style={{ maxWidth: 640 }}>
      <h1 className="display" style={{ margin: 0, fontWeight: 700, fontSize: 32, letterSpacing: "-0.02em", color: "var(--text)" }}>
        New path
      </h1>

      <div
        style={{
          display: "flex",
          gap: 6,
          marginTop: 20,
          background: "var(--border-soft)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: 4,
          width: "fit-content",
        }}
      >
        {(["manual", "import"] as const).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: mode === m ? 700 : 600,
              fontSize: 13.5,
              color: mode === m ? "#fff" : "var(--muted)",
              background: mode === m ? "var(--violet)" : "transparent",
              border: "none",
              padding: "8px 18px",
              borderRadius: 7,
              cursor: "pointer",
            }}
          >
            {m === "manual" ? "Manual" : "Import from AI"}
          </button>
        ))}
      </div>

      {mode === "import" && draft && (
        <div
          style={{
            marginTop: 24,
            background: "rgba(124,92,255,0.06)",
            border: "1.5px dashed rgba(124,92,255,0.35)",
            borderRadius: 12,
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span className="mono" style={{ fontSize: 12, color: "var(--violet-soft)" }}>
            ⌁
          </span>
          <span style={{ fontSize: 14, color: "var(--text-dim)" }}>
            Draft received from <span style={{ color: "var(--violet-soft)" }}>{draft.agent}</span> ·{" "}
            {formatDate(draft.createdAt)} — trim and reorder below, then confirm.
          </span>
        </div>
      )}
      {mode === "import" && !draft && (
        <div style={{ marginTop: 24, fontSize: 14, color: "var(--muted)" }}>No drafts waiting. Ask an agent to file one via MCP.</div>
      )}

      {(mode === "manual" || draft) && (
        <>
          <div style={{ marginTop: 24 }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 8 }}>
              TITLE
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Name this path"
              className="display"
              style={{
                width: "100%",
                background: "var(--surface)",
                border: "1px solid var(--border-strong)",
                borderRadius: 10,
                padding: "14px 18px",
                fontWeight: 600,
                fontSize: 20,
                color: "var(--text)",
                outline: "none",
              }}
            />
            <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", margin: "18px 0 8px" }}>
              DESCRIPTION
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does closing this look like?"
              rows={3}
              style={{
                width: "100%",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "14px 18px",
                fontSize: 14.5,
                color: "var(--text-dim)",
                outline: "none",
                resize: "vertical",
              }}
            />
          </div>

          <div style={{ marginTop: 24 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em" }}>
                MILESTONES · {milestones.length} · drag to reorder
              </span>
              <span style={{ fontSize: 12.5, color: "var(--muted-quiet)" }}>preview matches the timeline exactly</span>
            </div>
            <div style={{ position: "relative", paddingLeft: 44 }}>
              <div style={{ position: "absolute", left: 15, top: 14, bottom: 14, width: 3, borderRadius: 2, background: "var(--border)" }} />
              {milestones.map((m, i) => (
                <div
                  key={m.key}
                  draggable
                  onDragStart={() => setDragIndex(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== i) reorder(dragIndex, i);
                    setDragIndex(null);
                  }}
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: "13px 16px",
                    marginBottom: 8,
                  }}
                >
                  <span
                    className="mono node"
                    style={{
                      position: "absolute",
                      left: -37,
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background: "var(--ink)",
                      border: "2px solid var(--border-strong)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 9,
                      color: "var(--muted)",
                    }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ opacity: 0.4, cursor: "grab", flex: "none" }}>⠿</span>
                  <input
                    value={m.title}
                    onChange={(e) => updateMilestone(m.key, e.target.value)}
                    placeholder="Milestone title"
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      fontSize: 14.5,
                      color: "var(--text)",
                      fontFamily: "var(--font-body)",
                    }}
                  />
                  <button
                    onClick={() => removeMilestone(m.key)}
                    className="mono"
                    style={{ background: "none", border: "none", color: "var(--muted-quiet)", fontSize: 11, cursor: "pointer" }}
                  >
                    remove
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addMilestone}
              style={{
                marginTop: 4,
                background: "none",
                border: "none",
                color: "var(--muted-quiet)",
                fontSize: 13.5,
                cursor: "pointer",
                fontFamily: "var(--font-body)",
              }}
            >
              + Add milestone
            </button>
          </div>

          <div style={{ display: "flex", gap: 14, marginTop: 28 }}>
            <Button style={{ flex: 1 }} onClick={handleCreate} disabled={!title.trim()}>
              Create path
            </Button>
            {activeDraftId && (
              <Button variant="ghost" onClick={handleDiscardDraft}>
                Discard draft
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
