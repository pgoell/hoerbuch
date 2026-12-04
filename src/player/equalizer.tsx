import { cn } from "@/lib/utils";

export function Equalizer({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex h-3.5 items-end gap-0.5", className)} aria-hidden>
      {[0, 1, 2].map((bar) => (
        <i
          key={bar}
          className={cn("w-[3px] rounded-[1px] bg-primary", playing ? "animate-eq" : "h-1/3")}
          style={playing ? { animationDelay: `${bar * -0.3}s` } : undefined}
        />
      ))}
    </span>
  );
}
