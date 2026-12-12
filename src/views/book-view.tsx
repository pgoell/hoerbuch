"use client";

import { ChevronLeft, Pause, Play } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { listened, minutes, total, usePlayer } from "@/player";
import { ChapterList } from "./chapter-list";
import { label } from "./library-view";

export function BookView({ id }: { id: string }) {
  const player = usePlayer();
  const book = player.books.find((b) => b.id === id);
  if (!book) return <p className="p-6 text-muted-foreground">Dieses Hörbuch gibt es nicht.</p>;

  const loaded = player.book?.id === book.id;
  const place = loaded ? { chapter: player.chapter, position: player.position } : player.placeOf(book);
  const heard = listened(book, place);
  const playingHere = loaded && player.playing;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-3 px-5 pb-32 lg:px-0 lg:pb-0">
      <div className="pt-[calc(env(safe-area-inset-top)+0.75rem)] lg:hidden">
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="size-11 rounded-full bg-background/55 hover:bg-background/75"
        >
          <Link href="/" aria-label="Zur Bibliothek">
            <ChevronLeft className="size-6" />
          </Link>
        </Button>
      </div>
      <img
        src={book.cover}
        alt=""
        className="size-[124px] self-center rounded-3xl object-cover shadow-xl shadow-black/45 lg:size-[120px] lg:self-start"
      />
      <h1 className="font-heading text-[21px] leading-tight lg:text-[26px]">{book.title}</h1>
      <p className="text-[13px] text-muted-foreground">
        <span className="font-bold text-foreground">{book.subtitle}</span>, {book.chapters.length} Kapitel,{" "}
        {minutes(total(book))}
      </p>
      <div className="flex items-center gap-3.5">
        <div className="flex-1">
          <Progress value={(100 * heard) / total(book)} className="h-[5px] bg-foreground/25" />
          <p className="mt-2 text-[13px] text-muted-foreground">
            {heard > 1 ? `Noch ${minutes(total(book) - heard)}` : "Noch nicht angefangen"}
          </p>
        </div>
        <Button
          size="icon"
          className="size-14 rounded-full transition-transform hover:scale-105 active:scale-95"
          onClick={() => (playingHere ? player.toggle() : player.play(book.id))}
          aria-label={playingHere ? "Pause" : "Abspielen"}
        >
          {playingHere ? <Pause className="size-6 fill-current" /> : <Play className="ml-0.5 size-6 fill-current" />}
        </Button>
      </div>
      <h2 className={`mt-1 hidden lg:block ${label}`}>Kapitel</h2>
      <ChapterList book={book} />
    </main>
  );
}
