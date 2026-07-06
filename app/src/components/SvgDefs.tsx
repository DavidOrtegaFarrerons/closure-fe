/** Mounted once at the app root. Gradient defs referenced by id from LoopRing / SealGlyph. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="grad-warm-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C5CFF" />
          <stop offset="100%" stopColor="#FF9E45" />
        </linearGradient>
        <linearGradient id="grad-warm-light" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6A4BEE" />
          <stop offset="100%" stopColor="#F08A2E" />
        </linearGradient>
        <radialGradient id="grad-seal-dark" cx="35%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#F6D98A" />
          <stop offset="55%" stopColor="#E8B84B" />
          <stop offset="100%" stopColor="#B7872C" />
        </radialGradient>
        <radialGradient id="grad-seal-light" cx="35%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#F6D98A" />
          <stop offset="55%" stopColor="#D9A63A" />
          <stop offset="100%" stopColor="#A97A28" />
        </radialGradient>
        <linearGradient id="grad-seal-btn-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6D98A" />
          <stop offset="55%" stopColor="#E8B84B" />
          <stop offset="100%" stopColor="#C9973B" />
        </linearGradient>
      </defs>
    </svg>
  );
}
