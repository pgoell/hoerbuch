"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

const RADIUS = 45;
const AROUND = 2 * Math.PI * RADIUS;

function Ring({ fraction, knob, width }: { fraction: number; knob?: boolean; width: number }) {
  const share = Math.min(1, Math.max(0, fraction || 0));
  const angle = 2 * Math.PI * share - Math.PI / 2;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
      <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth={width} className="stroke-foreground/25" />
      {share > 0 && (
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray={`${AROUND * share} ${AROUND}`}
          transform="rotate(-90 50 50)"
          className="stroke-primary"
        />
      )}
      {knob && (
        <circle
          cx={50 + RADIUS * Math.cos(angle)}
          cy={50 + RADIUS * Math.sin(angle)}
          r="4.2"
          className="fill-foreground"
        />
      )}
    </svg>
  );
}

export function Porthole({ src, fraction, className }: { src: string; fraction: number; className?: string }) {
  return (
    <span className={cn("relative block aspect-square", className)}>
      <img src={src} alt="" className="absolute inset-[11%] size-[78%] rounded-full bg-card object-cover" />
      <Ring fraction={fraction} width={4} />
    </span>
  );
}

type RingSliderProps = {
  src: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  valueText: string;
  className?: string;
};

const KEY_STEPS: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 };

export function RingSlider({ src, value, max, onChange, label, valueText, className }: RingSliderProps) {
  const dragging = useRef(false);
  const lastTurn = useRef(0);

  const at = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    return { far: Math.hypot(x, y) / (box.width / 2), turn: (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1 };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const { far, turn } = at(event);
    if (far < 0.72) return;
    dragging.current = true;
    lastTurn.current = turn;
    event.currentTarget.setPointerCapture(event.pointerId);
    onChange(turn * max);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const { turn } = at(event);
    if (Math.abs(turn - lastTurn.current) > 0.5) return;
    lastTurn.current = turn;
    onChange(turn * max);
  };

  const release = () => {
    dragging.current = false;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined && event.key !== "Home") return;
    event.preventDefault();
    onChange(step === undefined ? 0 : Math.min(max, Math.max(0, value + step)));
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.floor(max)}
      aria-valuenow={Math.floor(value)}
      aria-valuetext={valueText}
      data-vaul-no-drag=""
      className={cn(
        "relative aspect-square touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        className="absolute inset-[13%] size-[74%] rounded-full bg-card object-cover shadow-2xl shadow-black/50"
      />
      <Ring fraction={value / max} knob width={2.4} />
    </div>
  );
}
