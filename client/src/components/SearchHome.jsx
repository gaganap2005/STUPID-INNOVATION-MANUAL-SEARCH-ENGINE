import { useState } from "react";

const TAGLINES = [
  "Knowledge must be earned.",
  "Google gives answers. We give suffering.",
  "Type. Flap. Regret. Learn.",
];

export default function SearchHome({ onSearch, loading, error }) {
  const [q, setQ] = useState("");
  const tag = TAGLINES[Math.floor(Math.random() * TAGLINES.length)];

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed || loading) return;
    onSearch(trimmed);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 animate-fade-in">
      <div className="text-center mb-10 space-y-2">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
          Manual Search Engine
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-md mx-auto">{tag}</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 shadow-2xl shadow-emerald-950/40 rounded-full overflow-hidden bg-slate-900/80 border border-slate-700/80 focus-within:border-emerald-500/50 transition-colors">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the encyclopedia of pain…"
            className="flex-1 bg-transparent px-6 py-4 text-slate-100 placeholder:text-slate-500 outline-none text-lg"
            autoComplete="off"
            disabled={loading}
            aria-label="Search query"
          />
          <button
            type="submit"
            disabled={loading || !q.trim()}
            className="sm:rounded-full rounded-xl m-1 px-8 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-colors"
          >
            {loading ? "Summoning…" : "Search"}
          </button>
        </div>
        {error && (
          <p className="text-center text-rose-400 text-sm animate-slide-up" role="alert">
            {error}
          </p>
        )}
      </form>

      <p className="mt-12 text-xs text-slate-600">Results powered by Wikipedia · Game powered by you</p>
    </div>
  );
}
