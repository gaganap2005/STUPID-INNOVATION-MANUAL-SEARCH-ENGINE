const POOL = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Deterministic-ish scramble per index so text doesn't flicker every frame */
export function scrambleChar(ch, seed) {
  if (/\s/.test(ch)) return ch;
  const idx = (seed * 31 + ch.charCodeAt(0)) % POOL.length;
  return POOL[Math.abs(idx)];
}

export function scrambleSegment(text, baseSeed = 0) {
  return [...text].map((c, i) => scrambleChar(c, baseSeed + i)).join("");
}
