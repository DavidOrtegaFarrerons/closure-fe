import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/Button";
import type { Appearance } from "../types";
import { relativeTime } from "../lib/format";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <div className="mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em", margin: "28px 0 10px" }}>
        {title}
      </div>
      {children}
    </>
  );
}

export function Settings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { data: profile, reload: reloadProfile } = useAsync(() => api.getProfile(), []);
  const { data: mcp, reload: reloadMcp } = useAsync(() => api.getMcpSettings(), []);
  const { data: log } = useAsync(() => api.getMcpLog(), []);
  const { appearance, setAppearance } = useTheme();
  const [name, setName] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  if (!profile || !mcp) return null;
  const displayName = name || profile.name;

  async function saveName(value: string) {
    await api.updateProfile({ name: value });
    reloadProfile();
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  async function copy(text: string, key: string) {
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  }

  async function rotateToken() {
    const { token } = await api.rotateMcpToken();
    reloadMcp();
    copy(token, "token");
  }

  return (
    <div className="wide-page" style={{ maxWidth: 680 }}>
      <h1 className="display" style={{ margin: 0, fontWeight: 700, fontSize: 32, letterSpacing: "-0.02em", color: "var(--text)" }}>
        Settings
      </h1>

      <Section title="PROFILE">
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 14.5, color: "var(--text)" }}>Name on certificates</div>
            <div style={{ fontSize: 12.5, color: "var(--muted-quiet)", marginTop: 3 }}>Printed exactly as written</div>
          </div>
          <input
            value={displayName}
            onChange={(e) => setName(e.target.value)}
            onBlur={(e) => saveName(e.target.value)}
            style={{
              background: "var(--ink)",
              border: "1px solid var(--border-strong)",
              borderRadius: 8,
              padding: "10px 16px",
              fontSize: 14,
              color: "var(--text)",
              minWidth: 200,
              outline: "none",
            }}
          />
        </div>
      </Section>

      <Section title="ACCOUNT">
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: 14.5, color: "var(--text)" }}>{profile.email}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted-quiet)", marginTop: 3 }}>Signed in</div>
          </div>
          <Button variant="ghost" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </Section>

      <Section title="APPEARANCE">
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 14.5, color: "var(--text)" }}>Theme</div>
          <div style={{ display: "flex", gap: 4, background: "var(--border-soft)", border: "1px solid var(--border)", borderRadius: 9, padding: 3 }}>
            {(["dark", "light", "system"] as Appearance[]).map((a) => (
              <button
                key={a}
                onClick={() => setAppearance(a)}
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: appearance === a ? 700 : 400,
                  fontSize: 13,
                  color: appearance === a ? "#fff" : "var(--muted)",
                  background: appearance === a ? "var(--violet)" : "transparent",
                  border: "none",
                  borderRadius: 6,
                  padding: "7px 16px",
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section title="CONNECTED AGENTS">
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "18px 22px", borderBottom: "1px solid var(--border-soft)" }}>
            <div style={{ fontSize: 14.5, color: "var(--text)" }}>MCP endpoint</div>
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <div className="mono" style={{ flex: 1, background: "var(--ink)", border: "1px solid var(--border-strong)", borderRadius: 8, padding: "11px 14px", fontSize: 12.5, color: "var(--text-dim)" }}>
                {mcp.endpointUrl}
              </div>
              <button
                onClick={() => copy(mcp.endpointUrl, "endpoint")}
                className="mono"
                style={{ background: "var(--border-soft)", color: "var(--text)", border: "1px solid var(--border-strong)", borderRadius: 8, padding: "0 16px", fontSize: 12, cursor: "pointer" }}
              >
                {copied === "endpoint" ? "copied" : "copy"}
              </button>
            </div>
          </div>
          <div style={{ padding: "18px 22px", borderBottom: "1px solid var(--border-soft)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 14.5, color: "var(--text)" }}>Access token</div>
              <button
                onClick={rotateToken}
                className="mono"
                style={{ background: "rgba(124,92,255,0.12)", color: "var(--violet-soft)", border: "1px solid rgba(124,92,255,0.35)", borderRadius: 8, padding: "8px 14px", fontSize: 12, cursor: "pointer" }}
              >
                generate new
              </button>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <div className="mono" style={{ flex: 1, background: "var(--ink)", border: "1px solid var(--border-strong)", borderRadius: 8, padding: "11px 14px", fontSize: 12.5, color: "var(--text-dim)" }}>
                {mcp.tokenMasked}
              </div>
              <button
                onClick={() => copy(mcp.tokenMasked, "token-view")}
                className="mono"
                style={{ background: "var(--border-soft)", color: "var(--text)", border: "1px solid var(--border-strong)", borderRadius: 8, padding: "0 16px", fontSize: 12, cursor: "pointer" }}
              >
                {copied === "token" ? "copied!" : copied === "token-view" ? "copied" : "copy"}
              </button>
            </div>
          </div>
          <div style={{ padding: "18px 22px" }}>
            <div style={{ fontSize: 14.5, color: "var(--text)", marginBottom: 12 }}>Recent agent activity</div>
            <div className="mono" style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 12 }}>
              {log?.map((entry) => (
                <div key={entry.id} style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                  <span style={{ color: "var(--text-dim)" }}>{entry.summary}</span>
                  <span style={{ color: "var(--muted-quiet)", flex: "none" }}>{relativeTime(entry.timestamp)}</span>
                </div>
              ))}
              {(!log || log.length === 0) && <span style={{ color: "var(--muted-quiet)" }}>No agent activity yet.</span>}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
