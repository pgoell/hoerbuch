"use client";

import { Check, Moon, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { RingSlider } from "@/scenery";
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
  return (
    <Button
      variant="ghost"
      className="size-[50px] rounded-full border border-foreground/25 text-sm font-bold hover:bg-white/10"
      onClick={onClick}
      aria-label={seconds < 0 ? `${-seconds} Sekunden zurück` : `${seconds} Sekunden vor`}
    >
      {seconds < 0 ? `−${-seconds}` : `+${seconds}`}
    </Button>
  );
}

function Options() {
  const { speed, setSpeed, sleep, setSleep, sleepLeft } = usePlayer();
  const sleepLabel = sleep === "end" ? "Kapitelende" : sleep ? `${Math.ceil(sleepLeft / 60_000)} Min.` : "Schlaf-Timer";
  return (
    <div className="flex w-full items-center gap-3 rounded-[30px] bg-card p-3.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            className="h-[52px] w-[74px] rounded-full bg-background text-[15px] font-bold hover:bg-background/70"
            aria-label={`Tempo, ${decimal(speed)}×`}
          >
            {decimal(speed)}×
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
          <Button className="h-[52px] flex-1 rounded-full text-[15px] font-bold">
            <Moon className="fill-current" /> {sleepLabel}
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

export function PlayerPanel({ className }: { className?: string }) {
  const { book, chapter, position, playing, toggle, seek, skip, next, previous } = usePlayer();
  if (!book) return null;
  const length = book.chapters[chapter]?.duration ?? 0;
  return (
    <div className={cn("flex flex-col items-center justify-between gap-5", className)}>
      <RingSlider
        src={book.cover}
        value={position}
        max={Math.max(1, length)}
        onChange={seek}
        label="Position im Kapitel"
        valueText={clock(position)}
        className="w-[min(17rem,70vw,38dvh)] lg:w-[min(20.5rem,38dvh)]"
      />
      <div className="flex w-full items-end justify-between gap-2">
        <span className="pb-1 text-[13px] text-muted-foreground tabular-nums">{clock(position)}</span>
        <div className="min-w-0 text-center">
          <p className="line-clamp-2 font-heading text-[26px] leading-tight">{book.chapters[chapter]?.title}</p>
          <p className="truncate text-sm text-muted-foreground">{book.subtitle}</p>
        </div>
        <span className="pb-1 text-[13px] text-muted-foreground tabular-nums">−{clock(length - position)}</span>
      </div>
      <div className="flex w-full items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          className="size-11 rounded-full hover:bg-white/10"
          onClick={previous}
          aria-label="Voriges Kapitel"
        >
          <SkipBack className="size-6 fill-current" />
        </Button>
        <Jump seconds={-15} onClick={() => skip(-15)} />
        <Button
          size="icon"
          className="size-[76px] rounded-full bg-foreground text-background ring-[6px] ring-foreground/25 transition-transform hover:scale-105 hover:bg-foreground active:scale-95"
          onClick={toggle}
          aria-label={playing ? "Pause" : "Abspielen"}
        >
          {playing ? <Pause className="size-8 fill-current" /> : <Play className="ml-1 size-8 fill-current" />}
        </Button>
        <Jump seconds={30} onClick={() => skip(30)} />
        <Button
          variant="ghost"
          size="icon"
          className="size-11 rounded-full hover:bg-white/10"
          onClick={next}
          aria-label="Nächstes Kapitel"
        >
          <SkipForward className="size-6 fill-current" />
        </Button>
      </div>
      <Options />
    </div>
  );
}
