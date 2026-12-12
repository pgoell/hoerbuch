"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Book } from "@/library";
import { chapterName, listened, minutes, resumeAt, total, usePlayer } from "@/player";
import { Porthole } from "@/scenery";

function greeting(hour: number) {
  if (hour < 11) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

export const label = "text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase";

function Continue({ book }: { book: Book }) {
  const player = usePlayer();
  const loaded = player.book?.id === book.id;
  const at = loaded ? { chapter: player.chapter, position: player.position } : resumeAt(book, player.placeOf(book));
  const playingHere = loaded && player.playing;
  return (
    <section className="flex flex-col gap-3.5">
      <Link href={`/book/${book.id}`} className="mt-3 ml-3 w-fit" aria-label={book.title}>
        <img
          src={book.cover}
          alt=""
          className="size-[150px] -rotate-6 rounded-3xl object-cover shadow-xl shadow-black/45"
        />
      </Link>
      <div className="flex items-center gap-3">
        <Link href={`/book/${book.id}`} className="min-w-0 flex-1">
          <span className={`block ${label}`}>Weiterhören</span>
          <span className="mt-0.5 line-clamp-2 font-heading text-2xl leading-tight">
            {chapterName(book.chapters[at.chapter]?.title ?? "")}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{book.title}</span>
        </Link>
        <Button
          size="icon"
          className="size-[58px] shrink-0 rounded-full transition-transform hover:scale-105 active:scale-95"
          onClick={() => (playingHere ? player.toggle() : player.play(book.id))}
          aria-label={playingHere ? "Pause" : "Weiterhören"}
        >
          {playingHere ? <Pause className="size-6 fill-current" /> : <Play className="ml-0.5 size-6 fill-current" />}
        </Button>
      </div>
      <Progress value={(100 * listened(book, at)) / total(book)} className="h-[5px] bg-foreground/25" />
    </section>
  );
}

function Shelf({ books }: { books: Book[] }) {
  const { placeOf } = usePlayer();
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2">
      {books.map((book) => {
        const share = Math.min(100, (100 * listened(book, placeOf(book))) / total(book));
        return (
          <Link key={book.id} href={`/book/${book.id}`} className="flex flex-col items-center gap-1 text-center">
            <Porthole src={book.cover} fraction={share / 100} className="w-[100px]" />
            <span className="line-clamp-3 text-[13px] leading-tight font-semibold">{book.title}</span>
            {share > 0 ? (
              <span className="text-xs font-bold text-primary">{Math.round(share)} % gehört</span>
            ) : (
              <span className="text-xs font-bold text-muted-foreground">{minutes(total(book))}</span>
            )}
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
    <main className="mx-auto flex max-w-3xl flex-col gap-3.5 px-5 pb-32 lg:px-0 lg:pb-0">
      <h1 className="pt-[calc(env(safe-area-inset-top)+1.5rem)] font-heading text-[32px] leading-tight lg:pt-0 lg:text-[38px]">
        {hello}
      </h1>
      {recent && <Continue book={recent} />}
      <h2 className={`mt-2 ${label}`}>Deine Hörbücher</h2>
      <Shelf books={books} />
    </main>
  );
}
