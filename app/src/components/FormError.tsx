export function FormError({ children }: { children: string }) {
  return (
    <div
      style={{
        background: "rgba(255,107,107,0.08)",
        border: "1px solid rgba(255,107,107,0.35)",
        borderRadius: 10,
        padding: "12px 16px",
        marginBottom: 20,
      }}
    >
      <span style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13.5, color: "var(--alert)" }}>{children}</span>
    </div>
  );
}
