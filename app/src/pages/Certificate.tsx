import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { SealStamp } from "../components/SealStamp";
import { Button } from "../components/Button";
import { formatDate } from "../lib/format";

export function Certificate() {
  const { pathId } = useParams<{ pathId: string }>();
  const navigate = useNavigate();
  const { data: cert, loading } = useAsync(() => api.getCertificate(pathId!), [pathId]);

  if (loading || !cert) return null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--surface-quiet)", display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 16px" }}>
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Back
        </Button>
        <Button onClick={() => window.print()}>Print / save as PDF</Button>
      </div>

      <div
        className="certificate-print-area"
        style={{
          position: "relative",
          width: 1123,
          height: 794,
          maxWidth: "100%",
          aspectRatio: "1123 / 794",
          background: "var(--ink)",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
        }}
      >
        <svg width="820" height="820" viewBox="0 0 280 280" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", opacity: 0.05 }}>
          <circle cx="140" cy="140" r="124" fill="none" stroke="var(--seal)" strokeWidth="14" />
          <circle cx="140" cy="140" r="40" fill="var(--seal)" />
        </svg>
        <div style={{ position: "absolute", inset: 26, border: "1.5px solid rgba(232,184,75,0.45)" }} />
        <div style={{ position: "absolute", inset: 34, border: "1px solid rgba(232,184,75,0.22)" }} />

        <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 120px" }}>
          <svg width="56" height="56" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="24" fill="none" stroke="var(--seal)" strokeWidth="4" />
            <circle cx="30" cy="30" r="9" fill="var(--seal)" />
          </svg>
          <div className="mono" style={{ fontSize: 13, color: "var(--muted)", letterSpacing: "0.34em", marginTop: 30 }}>
            CERTIFICATE OF CLOSURE
          </div>
          <div style={{ fontSize: 15, color: "var(--muted)", marginTop: 36 }}>This certifies that</div>
          <div className="display" style={{ fontWeight: 700, fontSize: 52, letterSpacing: "-0.02em", color: "var(--text)", marginTop: 10 }}>
            {cert.recipientName}
          </div>
          <div style={{ fontSize: 15, color: "var(--muted)", marginTop: 26 }}>did open, pursue, and duly seal the path</div>
          <div className="display" style={{ fontWeight: 600, fontStyle: "italic", fontSize: 34, letterSpacing: "-0.015em", color: "var(--seal)", marginTop: 10 }}>
            {cert.pathTitle}
          </div>
          <div className="mono" style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 30 }}>
            {cert.milestoneCount} milestones · {cert.verifiedCount} verified by examination · {cert.durationDays} days
          </div>
          <div style={{ display: "flex", gap: 110, marginTop: 56, alignItems: "flex-end" }}>
            <div style={{ textAlign: "center" }}>
              <div className="mono" style={{ fontSize: 13, color: "var(--text)", paddingBottom: 8 }}>
                {formatDate(cert.sealedAt)}
              </div>
              <div style={{ width: 190, borderTop: "1px solid var(--border-strong)", paddingTop: 8, fontSize: 12, color: "var(--muted)" }}>
                Date of seal
              </div>
            </div>
            {cert.witness && (
              <div style={{ textAlign: "center" }}>
                <div className="display" style={{ fontStyle: "italic", fontWeight: 500, fontSize: 21, color: "var(--text)", paddingBottom: 4 }}>
                  {cert.witness} <span className="mono" style={{ fontStyle: "normal", fontSize: 12, color: "var(--violet-soft)" }}>⌁</span>
                </div>
                <div style={{ width: 190, borderTop: "1px solid var(--border-strong)", paddingTop: 8, fontSize: 12, color: "var(--muted)" }}>
                  Witnessed by
                </div>
              </div>
            )}
          </div>
        </div>
        <SealStamp size={120} style={{ position: "absolute", right: 64, bottom: 56, transform: "rotate(-8deg)" }} />
      </div>
    </div>
  );
}
