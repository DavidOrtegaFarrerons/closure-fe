function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function lerpWarmColor(t: number, violet = "#7C5CFF", ember = "#FF9E45"): string {
  const [r1, g1, b1] = hexToRgb(violet);
  const [r2, g2, b2] = hexToRgb(ember);
  const c = Math.max(0, Math.min(1, t));
  const r = Math.round(r1 + (r2 - r1) * c);
  const g = Math.round(g1 + (g2 - g1) * c);
  const b = Math.round(b1 + (b2 - b1) * c);
  return `rgb(${r},${g},${b})`;
}
