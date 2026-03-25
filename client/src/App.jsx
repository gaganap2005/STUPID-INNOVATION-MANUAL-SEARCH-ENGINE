import { useCallback, useRef, useState } from "react";
import SearchHome from "./components/SearchHome.jsx";
import FlappyGame from "./components/FlappyGame.jsx";
import DecryptionLoader from "./components/DecryptionLoader.jsx";
import ResultReveal from "./components/ResultReveal.jsx";
import { revealPercentForScore } from "./utils/reveal.js";

/**
 * Phases: search → game → fake decryption → result.
 * State holds query, Wikipedia payload, score, and computed reveal %.
 */
export default function App() {
  const [phase, setPhase] = useState("home");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [extract, setExtract] = useState("");
  const [pageUrl, setPageUrl] = useState(null);
  const [score, setScore] = useState(0);
  const [revealedPercent, setRevealedPercent] = useState(0);
  const [gameKey, setGameKey] = useState(0);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const handleSearch = useCallback(async (q) => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`/search?q=${encodeURIComponent(q)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFetchError(data.error || "Search failed.");
        return;
      }
      setQuery(q);
      setTitle(data.title || q);
      setExtract(data.extract || "");
      setPageUrl(data.pageUrl || null);
      setGameKey((k) => k + 1);
      setPhase("game");
    } catch {
      setFetchError("Network error. Is the API running?");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGameOver = useCallback((finalScore) => {
    setScore(finalScore);
    setPhase("decrypt");
  }, []);

  const handleDecryptDone = useCallback(() => {
    setRevealedPercent(revealPercentForScore(scoreRef.current));
    setPhase("result");
  }, []);

  const handlePlayAgain = useCallback(() => {
    setGameKey((k) => k + 1);
    setPhase("game");
  }, []);

  const handleNewSearch = useCallback(() => {
    setPhase("home");
    setQuery("");
    setTitle("");
    setExtract("");
    setPageUrl(null);
    setScore(0);
    setRevealedPercent(0);
    setFetchError(null);
  }, []);

  return (
    <div className="min-h-screen">
      {phase === "home" && (
        <SearchHome onSearch={handleSearch} loading={loading} error={fetchError} />
      )}

      {phase === "game" && (
        <FlappyGame key={gameKey} onGameOver={handleGameOver} title={title || query} />
      )}

      {phase === "decrypt" && <DecryptionLoader score={score} onDone={handleDecryptDone} />}

      {phase === "result" && (
        <ResultReveal
          query={query}
          title={title}
          extract={extract}
          pageUrl={pageUrl}
          score={score}
          revealedPercent={revealedPercent}
          onNewSearch={handleNewSearch}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}
