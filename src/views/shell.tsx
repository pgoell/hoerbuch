"use client";

import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlayerPanel, usePlayer } from "@/player";
import { Hills, Porthole, Stars } from "@/scenery";
import { BookView } from "./book-view";
import { LibraryView, label } from "./library-view";

function Stage({ shownId }: { shownId?: string }) {
  const player = usePlayer();
  const shown = player.books.find((b) => b.id === shownId);
  if (player.book) {
    return (
      <>
        <div className="text-center">
          <p className={label}>Läuft gerade</p>
          <p className="text-[13px]">{player.book.title}</p>
        </div>
        <PlayerPanel className="min-h-0 w-full max-w-[30rem] flex-1 pt-4" />
      </>
    );
  }
  if (!shown) return null;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6">
      <Porthole src={shown.cover} fraction={0} className="w-[min(20.5rem,38dvh)]" />
      <p className="text-center font-heading text-[26px] leading-tight">{shown.title}</p>
      <Button
        size="icon"
        className="size-[76px] rounded-full bg-foreground text-background ring-[6px] ring-foreground/25 hover:bg-foreground"
        onClick={() => player.play(shown.id)}
        aria-label="Abspielen"
      >
        <Play className="ml-1 size-8 fill-current" />
      </Button>
    </div>
  );
}

export function Shell({ bookId }: { bookId?: string }) {
  const { books, book, placeOf } = usePlayer();
  const shownId = bookId ?? book?.id ?? books.find((b) => placeOf(b))?.id ?? books[0]?.id;
  return (
    <div className="relative isolate min-h-dvh overflow-x-clip lg:h-dvh lg:overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#3a3d4a,#5a5c69_240px,var(--background)_300px)] lg:bg-[linear-gradient(#3a3d4a,#565866_70%,var(--background))]" />
      <Stars className="-z-10 h-28 lg:h-2/5" />
      <div className="pointer-events-none absolute top-[52px] right-[8%] -z-10 size-[104px] rounded-full bg-primary lg:top-[12%] lg:right-[31%] lg:size-24" />
      <Hills className="top-0 -z-10 h-80 lg:top-auto lg:bottom-0 lg:h-[46%]" />
      <div className="mx-auto lg:grid lg:h-full lg:max-w-[1440px] lg:grid-cols-[330px_minmax(0,1fr)_370px] lg:gap-10 lg:px-12 lg:py-10">
        <div
          className={cn(
            "lg:block lg:overflow-y-auto lg:pr-3 lg:[scrollbar-color:#484b58_transparent] lg:[scrollbar-width:thin]",
            bookId && "hidden",
          )}
        >
          <LibraryView />
        </div>
        <div className="hidden min-h-0 flex-col items-center px-6 lg:flex">
          <Stage shownId={shownId} />
        </div>
        <div
          className={cn(
            "lg:block lg:overflow-y-auto lg:pr-3 lg:[scrollbar-color:#484b58_transparent] lg:[scrollbar-width:thin]",
            !bookId && "hidden",
          )}
        >
          {shownId && <BookView id={shownId} />}
        </div>
      </div>
    </div>
  );
}
