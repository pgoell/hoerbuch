"use client";

import { ChevronLeft, Pause, Play } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { listened, minutes, total, usePlayer } from "@/player";
import { ChapterList } from "./chapter-list";

export function BookView({ id }: { id: string }) {
  const player = usePlayer();
  const book = player.books.find((b) => b.id === id);
  if (!book) return <p className="p-6 text-muted-foreground">Dieses Hörbuch gibt es nicht.</p>;

  const loaded = player.book?.id === book.id;
  const place = loaded ? { chapter: player.chapter, position: player.position } : player.placeOf(book);
  const heard = listened(book, place);
  const playingHere = loaded && player.playing;

  return (
    <main className="relative mx-auto max-w-3xl px-4 pb-32">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30rem]"
        style={{ background: `linear-gradient(180deg, ${book.color} 0%, transparent 100%)` }}
      />
      <div className="pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <Button asChild variant="ghost" size="icon" className="rounded-full bg-black/30 hover:bg-black/50">
          <Link href="/" aria-label="Zur Bibliothek">
            <ChevronLeft className="size-6" />
          </Link>
        </Button>
      </div>

      <header className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end">
        <img
          src={`/api/books/${book.id}/cover`}
          alt=""
          className="mx-auto aspect-square w-[min(15rem,65vw)] rounded-md shadow-2xl shadow-black/50 sm:mx-0 sm:w-56"
        />
        <div className="min-w-0">
          <p className="hidden text-xs font-semibold tracking-wider uppercase sm:block">Hörbuch</p>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">{book.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{book.subtitle}</span>, {book.chapters.length} Kapitel,{" "}
            {minutes(total(book))}
          </p>
        </div>
      </header>

      <div className="mt-6 flex items-center gap-4">
        <div className="flex-1">
          <Progress value={(100 * heard) / total(book)} className="h-1 max-w-64 bg-white/15" />
          <p className="mt-2 text-xs text-muted-foreground">
            {heard > 1 ? `Noch ${minutes(total(book) - heard)}` : "Noch nicht angefangen"}
          </p>
        </div>
        <Button
          size="icon"
          className="size-14 rounded-full shadow-lg shadow-black/40 transition-transform hover:scale-105 active:scale-95"
          onClick={() => (playingHere ? player.toggle() : player.play(book.id))}
          aria-label={playingHere ? "Pause" : "Abspielen"}
        >
          {playingHere ? <Pause className="size-6 fill-current" /> : <Play className="ml-0.5 size-6 fill-current" />}
        </Button>
      </div>

      <ChapterList book={book} />
    </main>
  );
}
