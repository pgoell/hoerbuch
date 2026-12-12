"use client";

import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { minutes } from "./format";
import { NowPlaying } from "./now-playing";
import { usePlayer } from "./player-context";

export function MiniPlayer() {
  const { book, chapter, position, playing, toggle, setNowOpen } = usePlayer();
  if (!book) return null;
  const length = book.chapters[chapter]?.duration || 1;
  return (
    <div className="lg:hidden">
      <div className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-3xl">
        <div className="flex items-center gap-2.5 rounded-full bg-card p-1.5 shadow-2xl shadow-black/60 ring-1 ring-foreground/25">
          <button
            type="button"
            onClick={() => setNowOpen(true)}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            aria-label="Player öffnen"
          >
            <img src={book.cover} alt="" className="size-12 rounded-full object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{book.chapters[chapter]?.title}</span>
              <span className="block truncate text-xs text-muted-foreground">noch {minutes(length - position)}</span>
            </span>
          </button>
          <Button
            size="icon"
            className="size-12 rounded-full"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Abspielen"}
          >
            {playing ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
          </Button>
        </div>
      </div>
      <NowPlaying />
    </div>
  );
}
