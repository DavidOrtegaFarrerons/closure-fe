import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { Button } from "../components/Button";
import { VerdictBanner } from "../components/VerdictBanner";

export function Quiz() {
  const { pathId, milestoneId } = useParams<{ pathId: string; milestoneId: string }>();
  const navigate = useNavigate();
  const { data: path } = useAsync(() => api.getPath(pathId!), [pathId]);
  const { data: session, loading } = useAsync(() => api.startQuiz(milestoneId!), [milestoneId]);

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [finalPassed, setFinalPassed] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") navigate(`/paths/${pathId}/milestones/${milestoneId}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, pathId, milestoneId]);

  if (loading || !session || !path) return null;

  const milestone = path.milestones.find((m) => m.id === milestoneId);
  const question = session.questions[index];
  const total = session.questions.length;

  async function submit() {
    if (!answer.trim() || submitting) return;
    setSubmitting(true);
    const result = await api.submitQuizAnswer(session!.id, question.id, answer);
    setFeedback({ correct: result.correct, text: result.feedback });
    setAnswer("");
    if (result.sessionComplete) {
      setTimeout(() => setFinalPassed(result.sessionPassed), 900);
    } else {
      setTimeout(() => {
        setIndex(result.nextQuestionIndex);
        setFeedback(null);
        setSubmitting(false);
      }, 900);
    }
  }

  if (finalPassed !== null) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--ink)",
          textAlign: "center",
          padding: 24,
        }}
      >
        {finalPassed ? (
          <svg width="72" height="78" viewBox="0 0 12 13">
            <path d="M6 0.5 L11 2.5 V6.5 C11 9.5 8.8 11.6 6 12.5 C3.2 11.6 1 9.5 1 6.5 V2.5 Z" fill="none" stroke="var(--mint)" strokeWidth="0.8" />
            <path d="M3.8 6.4 L5.4 8 L8.4 4.8" fill="none" stroke="var(--mint)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
        <div className="display" style={{ fontWeight: 700, fontSize: 32, color: "var(--text)", marginTop: 20 }}>
          {finalPassed ? "Milestone verified" : "Not yet — review and retry"}
        </div>
        <div style={{ color: "var(--muted)", fontSize: 15, marginTop: 12, maxWidth: 420 }}>
          {finalPassed
            ? "That's the premium state — verified beats checked."
            : "No shame in it. Revisit the notes and come back when ready."}
        </div>
        <Button style={{ marginTop: 30 }} onClick={() => navigate(`/paths/${pathId}/milestones/${milestoneId}`)}>
          {finalPassed ? "Return to milestone" : "Retry when ready"}
        </Button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px 56px", background: "var(--ink)" }}>
      <div style={{ width: 640, maxWidth: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
          {path.title} / {milestone?.title} · verification
        </span>
        <button
          onClick={() => navigate(`/paths/${pathId}/milestones/${milestoneId}`)}
          className="mono"
          style={{ fontSize: 12, color: "var(--muted-quiet)", background: "none", border: "none", cursor: "pointer" }}
        >
          esc to exit
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 26 }}>
        {session.questions.map((q, i) => (
          <span
            key={q.id}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: i < index ? "var(--mint)" : i === index ? "var(--violet)" : "var(--border-strong)",
              boxShadow: i === index ? "0 0 8px rgba(124,92,255,0.6)" : undefined,
            }}
          />
        ))}
      </div>

      <div
        style={{
          width: 640,
          maxWidth: "100%",
          marginTop: 36,
          background: "var(--surface)",
          border: "1px solid var(--border-strong)",
          borderRadius: 16,
          padding: "36px 40px",
          boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
        }}
      >
        <div className="mono" style={{ fontSize: 11.5, color: "var(--muted)", letterSpacing: "0.08em" }}>
          QUESTION {index + 1} OF {total}
        </div>
        <div className="display" style={{ fontWeight: 600, fontSize: 26, lineHeight: 1.3, letterSpacing: "-0.015em", color: "var(--text)", marginTop: 14 }}>
          {question.prompt}
        </div>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={submitting}
          placeholder="Answer in your own words…"
          rows={4}
          style={{
            width: "100%",
            marginTop: 26,
            background: "var(--ink)",
            border: "1px solid var(--border-strong)",
            borderRadius: 10,
            padding: "18px 20px",
            minHeight: 110,
            fontSize: 15,
            lineHeight: 1.6,
            color: "var(--text-dimmer)",
            outline: "none",
            resize: "vertical",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 22, flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontSize: 13, color: "var(--muted-quiet)" }}>Answer in your own words. Claude grades for understanding, not phrasing.</span>
          <Button onClick={submit} disabled={submitting} style={{ padding: "12px 26px", fontSize: 14.5 }}>
            Submit answer
          </Button>
        </div>
      </div>

      {feedback && (
        <div style={{ width: 640, maxWidth: "100%", marginTop: 28 }}>
          <VerdictBanner passed={feedback.correct}>
            {feedback.correct ? (
              <>
                <span style={{ color: "var(--mint)" }}>Question {index + 1} passed.</span> {feedback.text}
              </>
            ) : (
              feedback.text
            )}
          </VerdictBanner>
        </div>
      )}
    </div>
  );
}
