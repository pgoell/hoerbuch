"use client";

import { Check, ChevronDown, Gauge, Moon, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { clock } from "./format";
import { type Sleep, usePlayer } from "./player-context";

const SPEEDS = [0.8, 0.9, 1, 1.1, 1.25, 1.5];
const SLEEPS: [Sleep, string][] = [
  [0, "Aus"],
  [15, "15 Minuten"],
  [30, "30 Minuten"],
  [45, "45 Minuten"],
  [60, "1 Stunde"],
  ["end", "Ende des Kapitels"],
];

const decimal = (n: number) => String(n).replace(".", ",");

function Jump({ seconds, onClick }: { seconds: number; onClick: () => void }) {
  const Icon = seconds < 0 ? RotateCcw : RotateCw;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative size-14 rounded-full hover:bg-white/10"
      onClick={onClick}
      aria-label={seconds < 0 ? `${-seconds} Sekunden zurück` : `${seconds} Sekunden vor`}
    >
      <Icon className="size-9" strokeWidth={1.5} />
      <span className="absolute inset-0 grid place-items-center pt-0.5 text-[10px] font-bold">{Math.abs(seconds)}</span>
    </Button>
  );
}

function Options() {
  const { speed, setSpeed, sleep, setSleep, sleepLeft } = usePlayer();
  const sleepLabel = sleep === "end" ? "Kapitelende" : sleep ? `${Math.ceil(sleepLeft / 60_000)} Min.` : "Schlaf-Timer";
  return (
    <div className="flex justify-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" className="rounded-full bg-white/10 hover:bg-white/15">
            <Gauge /> {decimal(speed)}×
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="min-w-40">
          <DropdownMenuLabel>Geschwindigkeit</DropdownMenuLabel>
          {SPEEDS.map((value) => (
            <DropdownMenuItem key={value} onSelect={() => setSpeed(value)}>
              {decimal(value)}× {value === speed && <Check className="ml-auto" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={sleep ? "default" : "secondary"}
            className={sleep ? "rounded-full" : "rounded-full bg-white/10 hover:bg-white/15"}
          >
            <Moon /> {sleepLabel}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="min-w-48">
          <DropdownMenuLabel>Schlaf-Timer</DropdownMenuLabel>
          {SLEEPS.map(([value, label]) => (
            <DropdownMenuItem key={label} onSelect={() => setSleep(value)}>
              {label} {value === sleep && <Check className="ml-auto" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function NowPlaying() {
  const { book, chapter, position, playing, toggle, seek, skip, next, previous, nowOpen, setNowOpen } = usePlayer();
  if (!book) return null;
  const length = book.chapters[chapter]?.duration ?? 0;
  return (
    <Drawer open={nowOpen} onOpenChange={setNowOpen}>
      <DrawerContent
        className="h-[100dvh] max-h-none! rounded-none! border-0 text-white"
        style={{
          background: `linear-gradient(180deg, ${book.color} 0%, color-mix(in oklch, ${book.color} 35%, black) 55%, oklch(0.16 0 0) 100%)`,
        }}
      >
        <div className="mx-auto flex h-full w-full max-w-md flex-col px-6 pt-[env(safe-area-inset-top)] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between py-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-white/10"
              onClick={() => setNowOpen(false)}
              aria-label="Schließen"
            >
              <ChevronDown className="size-7" />
            </Button>
            <div className="text-center">
              <p className="text-[11px] font-semibold tracking-widest text-white/60 uppercase">Läuft gerade</p>
              <p className="max-w-56 truncate text-xs font-semibold">{book.title}</p>
            </div>
            <span className="size-9" />
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center py-6">
            <img
              src={`/api/books/${book.id}/cover`}
              alt=""
              className="aspect-square max-h-full w-full rounded-lg object-cover shadow-2xl shadow-black/60"
            />
          </div>
          <DrawerTitle className="truncate text-2xl font-bold tracking-tight text-white">
            {book.chapters[chapter]?.title}
          </DrawerTitle>
          <DrawerDescription className="truncate text-base text-white/65">{book.subtitle}</DrawerDescription>
          <Slider
            className="mt-6 [&_[data-slot=slider-range]]:bg-white [&_[data-slot=slider-track]]:bg-white/25"
            min={0}
            max={Math.max(1, Math.floor(length))}
            step={1}
            value={[Math.floor(position)]}
            onValueChange={([value]) => seek(value ?? 0)}
            aria-label="Position im Kapitel"
          />
          <div className="mt-2 flex justify-between text-xs text-white/60 tabular-nums">
            <span>{clock(position)}</span>
            <span>-{clock(length - position)}</span>
          </div>
          <div className="my-5 flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              className="size-12 rounded-full hover:bg-white/10"
              onClick={previous}
              aria-label="Voriges Kapitel"
            >
              <SkipBack className="size-7 fill-current" />
            </Button>
            <Jump seconds={-15} onClick={() => skip(-15)} />
            <Button
              size="icon"
              className="size-[72px] rounded-full bg-white text-black shadow-lg transition-transform hover:scale-105 hover:bg-white active:scale-95"
              onClick={toggle}
              aria-label={playing ? "Pause" : "Abspielen"}
            >
              {playing ? <Pause className="size-8 fill-current" /> : <Play className="ml-1 size-8 fill-current" />}
            </Button>
            <Jump seconds={30} onClick={() => skip(30)} />
            <Button
              variant="ghost"
              size="icon"
              className="size-12 rounded-full hover:bg-white/10"
              onClick={next}
              aria-label="Nächstes Kapitel"
            >
              <SkipForward className="size-7 fill-current" />
            </Button>
          </div>
          <Options />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
