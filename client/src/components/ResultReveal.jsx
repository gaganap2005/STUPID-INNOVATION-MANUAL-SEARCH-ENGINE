import { useEffect, useMemo, useState } from "react";
import { revealedCharCount } from "../utils/reveal";
import { scrambleSegment } from "../utils/scramble";
import { loadLeaderboard, saveLeaderboardEntry } from "../utils/leaderboard";

export default function ResultReveal({
  query,
  title,
  extract,
  pageUrl,
  score,
  revealedPercent,
  onNewSearch,
  onPlayAgain,
}) {
  const [showBoard, setShowBoard] = useState(false);

  const { clearPart, maskedPart } = useMemo(() => {
    const n = revealedCharCount(extract, revealedPercent);
    const clear = extract.slice(0, n);
    const rest = extract.slice(n);
    return { clearPart: clear, maskedPart: scrambleSegment(rest, n) };
  }, [extract, revealedPercent]);

  useEffect(() => {
    saveLeaderboardEntry({
      query,
      score,
      revealedPercent,
      at: new Date().toISOString(),
    });
  }, [query, score, revealedPercent]);

  const board = loadLeaderboard();

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10 animate-fade-in">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <p className="text-slate-500 text-xs uppercase tracking-widest">You suffered for</p>
          <p className="text-4xl font-bold text-emerald-400">{score}</p>
          <p className="text-slate-400 text-sm">
            Unlock level: <span className="text-white font-semibold">{revealedPercent}%</span> of the article
          </p>
        </div>

        <article className="rounded-2xl border border-slate-700 bg-slate-900/60 p-6 shadow-xl backdrop-blur-sm">
          <h2 className="text-xl font-bold text-white mb-1">{title}</h2>
          <p className="text-xs text-slate-500 mb-4">Query: “{query}”</p>
          <div className="text-slate-200 leading-relaxed text-base whitespace-pre-wrap break-words">
            {!extract?.trim() ? (
              <p className="text-slate-500">No summary text was returned for this page.</p>
            ) : (
              <>
                <span>{clearPart}</span>
                <span className="inline blur-[2px] opacity-80 select-none" aria-hidden="true">
                  {maskedPart}
                </span>
              </>
            )}
          </div>
          {revealedPercent < 100 && (
            <p className="mt-4 text-amber-400/90 text-sm">
              The rest stays scrambled until you earn a higher score. No shortcuts. (Okay, one: play again.)
            </p>
          )}
          {pageUrl && (
            <a
              href={pageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-4 text-emerald-400 hover:underline text-sm"
            >
              Read the full article on Wikipedia →
            </a>
          )}
        </article>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={onPlayAgain}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
          >
            Play again to unlock more
          </button>
          <button
            type="button"
            onClick={onNewSearch}
            className="px-6 py-3 rounded-xl border border-slate-600 hover:bg-slate-800 text-slate-200 font-semibold transition-colors"
          >
            New search
          </button>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowBoard((s) => !s)}
            className="text-slate-500 hover:text-slate-300 text-sm underline underline-offset-2"
          >
            {showBoard ? "Hide" : "Show"} local leaderboard
          </button>
        </div>

        {showBoard && (
          <div className="rounded-xl border border-slate-700 bg-slate-900/40 p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-3">Hall of mild suffering</p>
            <ul className="space-y-2 text-sm">
              {board.length === 0 && <li className="text-slate-500">No runs yet.</li>}
              {board.map((e, i) => (
                <li key={`${e.at}-${i}`} className="flex justify-between gap-4 text-slate-300">
                  <span className="truncate" title={e.query}>
                    {i + 1}. {e.query}
                  </span>
                  <span className="text-emerald-400 shrink-0">
                    {e.score} pts · {e.revealedPercent}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
