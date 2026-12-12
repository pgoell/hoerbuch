"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Book } from "@/library";
import { chapterName, clock, Equalizer, minutes, resumeAt, usePlayer } from "@/player";

const wide = () => window.matchMedia("(min-width: 1024px)").matches;

type State = "done" | "current" | "ahead";

function Dot({ state, number, playing }: { state: State; number: number; playing: boolean }) {
  if (state === "done") {
    return (
      <span className="relative grid size-[30px] place-items-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-4" strokeWidth={3} />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span className="relative grid size-[30px] place-items-center rounded-full bg-foreground text-background ring-[5px] ring-foreground/25">
        <Equalizer playing={playing} />
      </span>
    );
  }
  return (
    <span className="relative grid size-[30px] place-items-center rounded-full border-2 border-foreground/25 bg-background text-[13px] text-muted-foreground tabular-nums">
      {number}
    </span>
  );
}

function Thread({ state, first, last }: { state: State; first: boolean; last: boolean }) {
  return (
    <>
      {!first && (
        <i
          className={cn(
            "absolute top-0 left-[22px] h-1/2 w-0.5",
            state === "ahead" ? "bg-foreground/25" : "bg-primary",
          )}
        />
      )}
      {!last && (
        <i
          className={cn(
            "absolute bottom-0 left-[22px] h-1/2 w-0.5",
            state === "done" ? "bg-primary" : "bg-foreground/25",
          )}
        />
      )}
    </>
  );
}

function Row(props: { state: State; number: number; title: string; length: number; left: number; playing: boolean }) {
  const { state, number, title, length, left, playing } = props;
  return (
    <>
      <Dot state={state} number={number} playing={playing} />
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate text-[15px]",
            state === "current" && "font-heading text-lg",
            state === "done" && "text-muted-foreground",
          )}
        >
          {chapterName(title)}
        </span>
        {state === "current" && left < length - 1 && (
          <span className="block text-xs text-primary">noch {minutes(left)}</span>
        )}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{clock(length)}</span>
    </>
  );
}

export function ChapterList({ book }: { book: Book }) {
  const player = usePlayer();
  const loaded = player.book?.id === book.id;
  const current = loaded ? player.chapter : resumeAt(book, player.placeOf(book)).chapter;
  const position = loaded ? player.position : (player.placeOf(book)?.position ?? 0);
  const started = loaded || player.placeOf(book) !== null;
  const stateOf = (n: number): State => {
    if (!started || n > current) return "ahead";
    return n === current ? "current" : "done";
  };
  const open = () => (wide() ? player.toggle() : player.setNowOpen(true));

  return (
    <ol>
      {book.chapters.map((c, n) => {
        const state = stateOf(n);
        const here = state === "current" && loaded;
        return (
          <li key={c.title} className="relative">
            <Thread state={state} first={n === 0} last={n === book.chapters.length - 1} />
            <button
              type="button"
              onClick={() => (here ? open() : player.play(book.id, n))}
              className={cn(
                "grid w-full grid-cols-[30px_1fr_auto] items-center gap-3 rounded-full px-2 text-left transition-colors hover:bg-white/[0.07] active:bg-white/10",
                state === "current" ? "min-h-[60px]" : "min-h-12",
              )}
            >
              <Row
                state={state}
                number={n}
                title={c.title}
                length={c.duration}
                left={c.duration - position}
                playing={loaded && player.playing}
              />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
