"use client";

import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NowPlaying } from "./now-playing";
import { usePlayer } from "./player-context";

export function MiniPlayer() {
  const { book, chapter, position, playing, toggle, setNowOpen } = usePlayer();
  if (!book) return null;
  const length = book.chapters[chapter]?.duration || 1;
  return (
    <>
      <div className="fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-3xl">
        <div
          className="relative flex items-center gap-3 overflow-hidden rounded-xl p-2 pr-3 shadow-2xl shadow-black/60 ring-1 ring-white/10 backdrop-blur-xl"
          style={{ background: `color-mix(in oklch, ${book.color} 70%, black)` }}
        >
          <button
            type="button"
            onClick={() => setNowOpen(true)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left"
            aria-label="Player öffnen"
          >
            <img src={`/api/books/${book.id}/cover`} alt="" className="size-11 rounded-md shadow-md" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{book.chapters[chapter]?.title}</span>
              <span className="block truncate text-xs text-white/70">{book.title}</span>
            </span>
          </button>
          <Button
            size="icon"
            variant="ghost"
            className="size-10 rounded-full hover:bg-white/10"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Abspielen"}
          >
            {playing ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current" />}
          </Button>
          <div className="absolute inset-x-2 bottom-0 h-0.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full bg-white" style={{ width: `${(100 * position) / length}%` }} />
          </div>
        </div>
      </div>
      <NowPlaying />
    </>
  );
}
