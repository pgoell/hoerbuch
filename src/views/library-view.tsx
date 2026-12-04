"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Book } from "@/library";
import { listened, minutes, resumeAt, total, usePlayer } from "@/player";

function greeting(hour: number) {
  if (hour < 11) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

function Continue({ book }: { book: Book }) {
  const player = usePlayer();
  const loaded = player.book?.id === book.id;
  const at = loaded ? { chapter: player.chapter, position: player.position } : resumeAt(book, player.placeOf(book));
  const playingHere = loaded && player.playing;
  return (
    <section
      className="relative flex items-center gap-4 overflow-hidden rounded-xl p-3 pr-4 ring-1 ring-white/10"
      style={{
        background: `linear-gradient(120deg, color-mix(in oklch, ${book.color} 85%, white 5%), oklch(0.2 0 0))`,
      }}
    >
      <Link href={`/book/${book.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <img src={`/api/books/${book.id}/cover`} alt="" className="size-24 rounded-md shadow-xl shadow-black/40" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold tracking-wider text-white/60 uppercase">Weiterhören</span>
          <span className="mt-1 block truncate text-lg font-bold">{book.chapters[at.chapter]?.title}</span>
          <span className="block truncate text-sm text-white/70">{book.title}</span>
          <Progress value={(100 * listened(book, at)) / total(book)} className="mt-3 h-1 bg-white/20" />
        </span>
      </Link>
      <Button
        size="icon"
        className="size-12 shrink-0 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
        onClick={() => (playingHere ? player.toggle() : player.play(book.id))}
        aria-label={playingHere ? "Pause" : "Weiterhören"}
      >
        {playingHere ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
      </Button>
    </section>
  );
}

function Shelf({ books }: { books: Book[] }) {
  const { placeOf } = usePlayer();
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {books.map((book) => {
        const share = Math.min(100, (100 * listened(book, placeOf(book))) / total(book));
        return (
          <Link
            key={book.id}
            href={`/book/${book.id}`}
            className="group rounded-lg bg-card/60 p-3 transition-colors hover:bg-card"
          >
            <img
              src={`/api/books/${book.id}/cover`}
              alt=""
              className="aspect-square w-full rounded-md shadow-lg shadow-black/40"
            />
            <p className="mt-3 line-clamp-2 text-sm font-semibold">{book.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {share > 0 ? `${Math.round(share)} % gehört` : minutes(total(book))}
            </p>
            {share > 0 && <Progress value={share} className="mt-2 h-1 bg-white/15" />}
          </Link>
        );
      })}
    </div>
  );
}

export function LibraryView() {
  const { books, book, placeOf } = usePlayer();
  const [hello, setHello] = useState("Hallo");
  useEffect(() => setHello(greeting(new Date().getHours())), []);
  const recent = book ?? books.find((b) => placeOf(b));

  return (
    <main className="mx-auto max-w-3xl px-4 pb-32">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72"
        style={{ background: `linear-gradient(180deg, ${recent?.color ?? "#1d2a4a"}99 0%, transparent 100%)` }}
      />
      <h1 className="pt-[calc(env(safe-area-inset-top)+1.75rem)] pb-5 text-3xl font-extrabold tracking-tight">
        {hello}
      </h1>
      {recent && <Continue book={recent} />}
      <h2 className="mt-9 mb-4 text-xl font-bold tracking-tight">Deine Hörbücher</h2>
      <Shelf books={books} />
    </main>
  );
}
