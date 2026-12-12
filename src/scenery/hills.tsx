import { cn } from "@/lib/utils";

const STARS: [number, number, number][] = [
  [4, 12, 1.5],
  [11, 58, 1],
  [19, 30, 2],
  [27, 74, 1],
  [34, 9, 1.5],
  [42, 44, 1],
  [49, 21, 2],
  [57, 66, 1],
  [63, 14, 1.5],
  [71, 49, 1],
  [78, 27, 2],
  [86, 70, 1],
  [92, 8, 1.5],
  [97, 39, 1],
];

export function Stars({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 w-full", className)}>
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r={r} className="fill-foreground/80" />
      ))}
    </svg>
  );
}

export function Hills({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 340 320"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-x-0 w-full", className)}
    >
      <path fill="#484b58" d="M0 130Q65 78 151 151T340 115V320H0Z" />
      <path fill="#383b47" d="M0 178Q64 222 208 145Q290 103 340 161V320H0Z" />
      <path fill="#292b35" d="M0 144Q70 147 176 219T340 165V320H0Z" />
      <path className="fill-background" d="M0 241Q95 282 202 225T340 203V320H0Z" />
    </svg>
  );
}
