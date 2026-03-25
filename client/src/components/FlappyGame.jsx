import { useEffect, useRef } from "react";
import { playFlap, playGameOver, playScore, resumeAudio } from "../utils/gameSounds";

/**
 * Minimal Flappy-style game: gravity, jump, scrolling pipes, collision.
 * Single requestAnimationFrame loop — no external game engines.
 */
const GRAVITY = 0.42;
const JUMP = -7.2;
const PIPE_WIDTH = 52;
const PIPE_GAP = 150;
const PIPE_SPEED = 3.2;
const SPAWN_INTERVAL_MS = 1700;
const BIRD_SIZE = 28;

export default function FlappyGame({ onGameOver, title }) {
  const canvasRef = useRef(null);
  const jumpRef = useRef(() => {});
  const onGameOverRef = useRef(onGameOver);
  onGameOverRef.current = onGameOver;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 400;
    const H = 520;
    canvas.width = W;
    canvas.height = H;

    const state = {
      birdX: 90,
      birdY: H / 2,
      vy: 0,
      pipes: [],
      score: 0,
      ended: false,
    };

    let lastPipeSpawn = performance.now();
    let rafId = 0;

    function jump() {
      if (state.ended) return;
      resumeAudio();
      state.vy = JUMP;
      playFlap();
    }
    jumpRef.current = jump;

    const onKey = (e) => {
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", onKey);

    function loop(now) {
      if (state.ended) return;

      state.vy += GRAVITY;
      state.birdY += state.vy;

      if (now - lastPipeSpawn > SPAWN_INTERVAL_MS) {
        const gapY = 100 + Math.random() * (H - 200 - PIPE_GAP);
        state.pipes.push({ x: W + PIPE_WIDTH, gapY, gap: PIPE_GAP, passed: false });
        lastPipeSpawn = now;
      }

      for (const p of state.pipes) {
        p.x -= PIPE_SPEED;
      }
      state.pipes = state.pipes.filter((p) => p.x > -PIPE_WIDTH);

      const bx = state.birdX;
      const by = state.birdY;
      const half = BIRD_SIZE / 2;

      for (const p of state.pipes) {
        if (!p.passed && bx > p.x + PIPE_WIDTH) {
          p.passed = true;
          state.score += 1;
          playScore();
        }
        const inX = bx + half > p.x && bx - half < p.x + PIPE_WIDTH;
        if (inX) {
          const topH = p.gapY;
          const botTop = p.gapY + p.gap;
          if (by - half < topH || by + half > botTop) {
            state.ended = true;
            playGameOver();
            onGameOverRef.current(state.score);
            return;
          }
        }
      }

      if (by - half < 0 || by + half > H) {
        state.ended = true;
        playGameOver();
        onGameOverRef.current(state.score);
        return;
      }

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);

      for (const p of state.pipes) {
        ctx.fillStyle = "#047857";
        ctx.fillRect(p.x, 0, PIPE_WIDTH, p.gapY);
        ctx.fillRect(p.x, p.gapY + p.gap, PIPE_WIDTH, H - p.gapY - p.gap);
        ctx.strokeStyle = "#065f46";
        ctx.strokeRect(p.x, 0, PIPE_WIDTH, p.gapY);
        ctx.strokeRect(p.x, p.gapY + p.gap, PIPE_WIDTH, H - p.gapY - p.gap);
      }

      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(bx, by, half, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 20px DM Sans, sans-serif";
      ctx.fillText(`Score: ${state.score}`, 16, 32);

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 animate-fade-in">
      <div className="text-center mb-4 max-w-lg">
        <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Query locked</p>
        <p className="text-emerald-400/90 font-medium truncate" title={title}>
          {title}
        </p>
        <p className="mt-3 text-slate-400 text-sm">
          Your result is ready — but first, flap through the pipes. Space or click to jump.
        </p>
      </div>

      <canvas
        ref={canvasRef}
        className="rounded-xl border border-slate-700 shadow-2xl cursor-pointer max-w-full"
        onClick={() => jumpRef.current()}
      />

      <p className="mt-4 text-slate-500 text-xs">Hit a pipe or the edge — game over. Final score = unlock tier.</p>
    </div>
  );
}
