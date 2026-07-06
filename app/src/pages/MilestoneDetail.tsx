import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { StateChip } from "../components/StateChip";
import { ChecklistItemRow } from "../components/ChecklistItemRow";
import { AttachmentChip } from "../components/AttachmentChip";
import { Button } from "../components/Button";

export function MilestoneDetail() {
  const { pathId, milestoneId } = useParams<{ pathId: string; milestoneId: string }>();
  const navigate = useNavigate();
  const { data: path, loading, reload } = useAsync(() => api.getPath(pathId!), [pathId]);
  const [newItem, setNewItem] = useState("");
  const [newLink, setNewLink] = useState("");
  const [celebrating, setCelebrating] = useState(false);

  if (loading || !path) return null;
  const milestone = path.milestones.find((m) => m.id === milestoneId);
  if (!milestone) return null;

  const notes = milestone.notes
    .split("\n")
    .filter(Boolean)
    .map((line) => line.replace(/^\*\*|\*\*$/g, ""));

  async function addChecklistItem() {
    if (!newItem.trim()) return;
    await api.addChecklistItem(milestone!.id, newItem.trim());
    setNewItem("");
    reload();
  }

  async function toggleItem(itemId: string, checked: boolean) {
    await api.updateChecklistItem(itemId, { checked });
    reload();
  }

  async function addLink() {
    if (!newLink.trim()) return;
    await api.addAttachment(milestone!.id, { type: "link", name: newLink.trim(), url: newLink.trim() });
    setNewLink("");
    reload();
  }

  async function handleFileDrop(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      await api.addAttachment(milestone!.id, { type: "file", name: file.name, url: `local://${file.name}` });
    }
    reload();
  }

  async function markComplete() {
    setCelebrating(true);
    await api.completeMilestone(milestone!.id);
    setTimeout(() => {
      navigate(`/paths/${path!.id}`);
    }, 420);
  }

  return (
    <div className="wide-page">
      <div className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
        <Link to={`/paths/${path.id}`} style={{ color: "var(--muted)" }}>
          {path.title}
        </Link>{" "}
        / milestone {milestone.index}/{path.milestones.length}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 10 }}>
        <h1 className="display" style={{ margin: 0, fontWeight: 700, fontSize: 36, letterSpacing: "-0.02em", color: "var(--text)" }}>
          {milestone.title}
        </h1>
        <StateChip state={milestone.state} />
      </div>

      <div
        style={{
          marginTop: 32,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
        }}
        className="milestone-grid"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "22px 26px" }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 14 }}>
              CHECKLIST · {milestone.checklist.filter((c) => c.checked).length}/{milestone.checklist.length}
            </div>
            {milestone.checklist.map((item) => (
              <div key={item.id} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <ChecklistItemRow item={item} onToggle={(checked) => toggleItem(item.id, checked)} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <input
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addChecklistItem()}
                placeholder="Add item"
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  color: "var(--muted-quiet)",
                  fontFamily: "var(--font-body)",
                  fontSize: 13.5,
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "22px 26px" }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 14 }}>
              ATTACHMENTS
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {milestone.attachments.map((a) => (
                <AttachmentChip
                  key={a.id}
                  attachment={a}
                  onRemove={async () => {
                    await api.deleteAttachment(a.id);
                    reload();
                  }}
                />
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <input
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addLink()}
                placeholder="paste a link and press enter"
                className="mono"
                style={{
                  flex: 1,
                  background: "var(--ink)",
                  border: "1px solid var(--border-strong)",
                  borderRadius: 8,
                  padding: "8px 12px",
                  color: "var(--text)",
                  fontSize: 12,
                  outline: "none",
                }}
              />
            </div>
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileDrop(e.dataTransfer.files);
              }}
              className="mono"
              style={{
                display: "block",
                marginTop: 14,
                border: "1.5px dashed var(--border-strong)",
                borderRadius: 10,
                padding: 18,
                textAlign: "center",
                fontSize: 11.5,
                color: "var(--muted-quiet)",
                cursor: "pointer",
              }}
            >
              drop files here
              <input type="file" multiple hidden onChange={(e) => handleFileDrop(e.target.files)} />
            </label>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "22px 26px", flex: 1 }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 14 }}>
              NOTES
            </div>
            <textarea
              defaultValue={milestone.notes}
              onBlur={(e) => api.updateMilestone(milestone!.id, { notes: e.target.value })}
              placeholder="Write here…"
              rows={notes.length > 0 ? Math.max(6, notes.length + 2) : 8}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                outline: "none",
                resize: "vertical",
                fontFamily: "var(--font-body)",
                fontSize: 15,
                lineHeight: 1.65,
                color: "var(--text-dimmer)",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 14, opacity: celebrating ? 0.6 : 1, transition: "opacity 0.2s" }}>
            <Button variant="secondary" full onClick={markComplete} disabled={milestone.state !== "open"}>
              Mark complete
            </Button>
            {milestone.state === "open" ? (
              <Link to={`/paths/${path.id}/milestones/${milestone.id}/quiz`} style={{ flex: 1 }}>
                <Button full>
                  <svg width="13" height="14" viewBox="0 0 12 13">
                    <path d="M6 0.5 L11 2.5 V6.5 C11 9.5 8.8 11.6 6 12.5 C3.2 11.6 1 9.5 1 6.5 V2.5 Z" fill="none" stroke="#fff" strokeWidth="1.3" />
                  </svg>
                  Verify with AI
                </Button>
              </Link>
            ) : (
              <Button full disabled style={{ flex: 1 }}>
                <svg width="13" height="14" viewBox="0 0 12 13">
                  <path d="M6 0.5 L11 2.5 V6.5 C11 9.5 8.8 11.6 6 12.5 C3.2 11.6 1 9.5 1 6.5 V2.5 Z" fill="none" stroke="#fff" strokeWidth="1.3" />
                </svg>
                Verify with AI
              </Button>
            )}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--muted-quiet)", textAlign: "center", marginTop: -10 }}>
            verified fills the segment with a shield-tick and a brief gold glint
          </div>
        </div>
      </div>
    </div>
  );
}
