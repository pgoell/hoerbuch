"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Book } from "@/library";
import { chapterName, clock, Equalizer, minutes, resumeAt, usePlayer } from "@/player";

export function ChapterList({ book }: { book: Book }) {
  const player = usePlayer();
  const loaded = player.book?.id === book.id;
  const current = loaded ? player.chapter : resumeAt(book, player.placeOf(book)).chapter;
  const position = loaded ? player.position : (player.placeOf(book)?.position ?? 0);
  const started = loaded || player.placeOf(book) !== null;

  return (
    <ol className="mt-2">
      {book.chapters.map((c, n) => {
        const isCurrent = started && n === current;
        const done = started && n < current;
        return (
          <li key={c.title}>
            <button
              type="button"
              onClick={() => (isCurrent && loaded ? player.setNowOpen(true) : player.play(book.id, n))}
              className="group grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-md px-2 py-2.5 text-left transition-colors hover:bg-white/[0.07] active:bg-white/10"
            >
              <span className="grid place-items-center text-sm text-muted-foreground tabular-nums">
                {isCurrent ? (
                  <Equalizer playing={loaded && player.playing} />
                ) : done ? (
                  <Check className="size-4 text-primary" />
                ) : (
                  n
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block truncate text-[15px] font-medium",
                    isCurrent && "text-primary",
                    done && "text-muted-foreground",
                  )}
                >
                  {chapterName(c.title)}
                </span>
                {isCurrent && position > 1 && (
                  <span className="block text-xs text-muted-foreground">noch {minutes(c.duration - position)}</span>
                )}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{clock(c.duration)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
