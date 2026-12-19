"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SilkAurora } from "@/components/ui/silk-aurora";
import { FlippingWordSwap } from "@/components/ui/flipping-word-swap";
import LaserFlow from "@/components/ui/laser-flow";
import HalftoneReveal from "@/components/ui/halftone-reveal";

type Mark = "X" | "O" | null;

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

function getResult(board: Mark[]) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [...line] as number[], draw: false };
    }
  }
  return {
    winner: null,
    line: [] as number[],
    draw: board.every(Boolean),
  };
}

/** True when there is room to show the character beside the box. */
function useSideLayout() {
  const [side, setSide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1180px)");
    const update = () => setSide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return side;
}

/** Preloads a sound and returns a function that plays it (overlapping clicks are fine). */
function useClickSound(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(src);
    audio.preload = "auto";
    audioRef.current = audio;
    return () => {
      audioRef.current = null;
    };
  }, [src]);

  return useCallback(() => {
    const shot = audioRef.current?.cloneNode(true) as
      | HTMLAudioElement
      | undefined;
    shot?.play().catch(() => {});
  }, []);
}

export function TicTacToe() {
  const boxRef = useRef<HTMLElement | null>(null);
  const sideLayout = useSideLayout();
  const playClick = useClickSound("/click.mp3");
  const [board, setBoard] = useState<Mark[]>(() => Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);

  const { winner, line, draw } = useMemo(() => getResult(board), [board]);
  const over = Boolean(winner) || draw;

  const play = (index: number) => {
    if (board[index] || over) return;
    playClick();
    const next = board.slice();
    next[index] = xTurn ? "X" : "O";
    setBoard(next);
    setXTurn(!xTurn);
  };

  const restart = () => {
    playClick();
    setBoard(Array(9).fill(null));
    setXTurn(true);
  };

  return (
    <main className="relative min-h-dvh w-full overflow-x-clip">
      {/* Background */}
      <SilkAurora className="fixed inset-0 z-0 h-dvh min-h-0" />

      {/* Laser beam landing on the game box */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <LaserFlow
          surfaceRef={boxRef}
          beamPosition={0.5}
          color="#2fe3cc"
        />
      </div>

      {/* Game */}
      <div className="pointer-events-none relative z-20 flex min-h-dvh items-center justify-center px-4 py-8">
        <div
          className={cn(
            "relative transition-transform duration-500 ease-out",
            winner && "max-[1179px]:-translate-y-[min(6rem,8dvh)]",
          )}
        >
          <section
            ref={boxRef}
            className="@container pointer-events-auto w-[min(92vw,28rem)] rounded-[28px] border border-ink/10 bg-panel p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] sm:p-8"
          >
            <h1 className="text-center text-[length:calc(100cqw/6.7)] leading-none text-ink">
              <FlippingWordSwap word1="Tic Tac Toe" word2="XO Game" />
            </h1>

            <div
              role="group"
              aria-label="Board"
              className="mx-auto mt-7 grid w-full grid-cols-3 gap-3"
            >
              {board.map((mark, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => play(i)}
                  disabled={Boolean(mark) || over}
                  aria-label={`Cell ${i + 1}${mark ? `, ${mark}` : ""}`}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-2xl border border-ink/10 bg-ink/[0.04] text-[length:calc(100cqw/5.2)] leading-none text-ink transition-colors",
                    "enabled:cursor-pointer enabled:hover:bg-ink/10 disabled:cursor-default",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50",
                    line.includes(i) && "border-ink/60 bg-ink/20",
                  )}
                >
                  {mark && (
                    <span className="animate-[pop_0.28s_ease-out]">{mark}</span>
                  )}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={restart}
              className={cn(
                "mx-auto mt-7 block rounded-full border border-ink/25 px-7 py-2 text-2xl leading-none text-ink transition-colors",
                "cursor-pointer hover:bg-ink/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50",
                over && "border-ink",
              )}
            >
              Restart
            </button>

            <p className="sr-only" aria-live="polite">
              {winner ? `${winner} wins` : draw ? "Draw" : ""}
            </p>
          </section>

          {/* Winner character, on one side of the box */}
          {winner && (
            <aside
              className={cn(
                "pointer-events-auto absolute overflow-hidden rounded-[28px] border border-ink/10 bg-panel animate-[fade-in_0.5s_ease-out]",
                "left-0 top-full mt-4 h-44 w-full",
                "min-[1180px]:left-full min-[1180px]:top-1/2 min-[1180px]:ml-10 min-[1180px]:mt-0 min-[1180px]:h-[440px] min-[1180px]:w-[310px] min-[1180px]:-translate-y-1/2",
              )}
            >
              <HalftoneReveal
                src="/character.png"
                fit="contain"
                mode="duotone"
                shape="dot"
                cellSize={sideLayout ? 5 : 3.5}
                angle={45}
                inkColor="#f6f1e7"
                accentColor="#6ed6c9"
                paperColor="#0a0a0d"
                revealRadius={sideLayout ? 110 : 70}
                wander
              />
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
