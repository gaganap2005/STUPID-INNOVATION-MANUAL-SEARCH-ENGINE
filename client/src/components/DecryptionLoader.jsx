import { useEffect, useRef, useState } from "react";
import { runFakeDecrypt } from "../utils/fakeDecrypt";

export default function DecryptionLoader({ score, onDone }) {
  const [progress, setProgress] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const ac = new AbortController();
    runFakeDecrypt({
      onProgress: setProgress,
      signal: ac.signal,
    })
      .then(() => onDoneRef.current())
      .catch(() => {});
    return () => ac.abort();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 animate-fade-in">
      <div className="w-full max-w-md space-y-6 text-center">
        <p className="text-slate-400 text-sm">
          Final score: <span className="text-emerald-400 font-bold text-lg">{score}</span>
        </p>
        <p className="text-2xl font-semibold text-white">Decrypting knowledge…</p>
        <p className="text-slate-400 text-sm">
          Running an unnecessarily expensive hash loop. Your CPU thanks us.
        </p>
        <div className="h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-600">
          <div
            className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-slate-500 font-mono text-sm">{progress}%</p>
      </div>
    </div>
  );
}
