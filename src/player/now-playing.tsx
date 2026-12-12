"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Hills, Stars } from "@/scenery";
import { usePlayer } from "./player-context";
import { PlayerPanel } from "./player-panel";

export function NowPlaying() {
  const { book, chapter, nowOpen, setNowOpen } = usePlayer();
  if (!book) return null;
  return (
    <Drawer open={nowOpen} onOpenChange={setNowOpen}>
      <DrawerContent className="h-[100dvh] max-h-none! overflow-hidden rounded-none! border-0 bg-[radial-gradient(circle_at_50%_30%,#3d404d_0%,var(--background)_62%)] text-foreground">
        <Stars className="h-[55%]" />
        <Hills className="bottom-0 h-56" />
        <div className="relative mx-auto flex h-full w-full max-w-md flex-col px-6 pt-[env(safe-area-inset-top)] pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between py-2">
            <Button
              variant="ghost"
              size="icon"
              className="size-11 rounded-full border border-foreground/25 hover:bg-white/10"
              onClick={() => setNowOpen(false)}
              aria-label="Schließen"
            >
              <ChevronDown className="size-6" />
            </Button>
            <div className="text-center">
              <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">Läuft gerade</p>
              <p className="max-w-56 truncate text-[13px]">{book.title}</p>
            </div>
            <span className="size-11" />
          </div>
          <DrawerTitle className="sr-only">{book.chapters[chapter]?.title}</DrawerTitle>
          <DrawerDescription className="sr-only">{book.subtitle}</DrawerDescription>
          <PlayerPanel className="min-h-0 flex-1 pt-3" />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
