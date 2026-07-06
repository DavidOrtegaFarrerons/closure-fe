const STOP_COLORS = [
  "rgba(124,92,255,0.45)",
  "rgba(124,92,255,0.6)",
  "rgba(138,88,235,0.7)",
  "rgba(168,104,190,0.75)",
  "rgba(198,120,140,0.8)",
  "rgba(228,136,100,0.85)",
  "rgba(255,148,74,0.9)",
  "#FF9E45",
];

function colorFor(intensity: number, isToday: boolean): string {
  if (intensity <= 0) return "var(--border)";
  const idx = Math.min(STOP_COLORS.length - 1, Math.round(intensity * (STOP_COLORS.length - 1)));
  const color = STOP_COLORS[idx];
  return isToday ? "#FF9E45" : color;
}

export function MomentumBar({ values, height = 34, compact = false }: { values: number[]; height?: number; compact?: boolean }) {
  const minH = compact ? 8 : 12;
  return (
    <div>
      <div style={{ display: "flex", gap: compact ? 4 : 6, alignItems: "flex-end", height }}>
        {values.map((v, i) => {
          const isToday = i === values.length - 1;
          const h = Math.max(minH, v * height);
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: h,
                borderRadius: compact ? 2 : 3,
                background: colorFor(v, isToday),
                boxShadow: isToday && v > 0.5 ? "0 0 10px rgba(255,158,69,0.5)" : undefined,
              }}
            />
          );
        })}
      </div>
      <div
        className="mono"
        style={{ display: "flex", justifyContent: "space-between", marginTop: compact ? 6 : 10, fontSize: compact ? 10 : 10.5, color: "var(--muted)" }}
      >
        <span>14d ago</span>
        <span>today</span>
      </div>
    </div>
  );
}
