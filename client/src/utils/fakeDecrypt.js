/**
 * Over-engineered "proof of work": hash random strings in a tight loop until a target
 * iteration count is reached (chunked with setTimeout so progress + UI stay responsive).
 */
function djb2(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

const ITERS_PER_CHUNK = 12000;

export function runFakeDecrypt({ onProgress, signal }) {
  const target = 75000 + Math.floor(Math.random() * 35000);
  let total = 0;

  return new Promise((resolve, reject) => {
    const tick = () => {
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      for (let i = 0; i < ITERS_PER_CHUNK; i++) {
        const s = Math.random().toString(36).slice(2) + total + i;
        djb2(s); // burn CPU — discarded
        total++;
        if (total >= target) {
          onProgress?.(100);
          resolve({ iterations: total });
          return;
        }
      }
      const pct = Math.min(99, Math.floor((total / target) * 100));
      onProgress?.(pct);
      setTimeout(tick, 0);
    };

    tick();
  });
}
