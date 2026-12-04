"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Book, Place } from "@/library";
import { newer, resumeAt } from "./format";

export type Sleep = 0 | 15 | 30 | 45 | 60 | "end";

type Player = {
  books: Book[];
  book: Book | null;
  chapter: number;
  position: number;
  playing: boolean;
  speed: number;
  sleep: Sleep;
  sleepLeft: number;
  nowOpen: boolean;
  placeOf: (book: Book) => Place | null;
  play: (bookId: string, chapter?: number) => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  skip: (seconds: number) => void;
  next: () => void;
  previous: () => void;
  setSpeed: (speed: number) => void;
  setSleep: (sleep: Sleep) => void;
  setNowOpen: (open: boolean) => void;
};

const PlayerContext = createContext<Player | null>(null);

export function usePlayer(): Player {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer needs a PlayerProvider");
  return player;
}

function remembered(bookId: string): Place | null {
  try {
    return JSON.parse(localStorage.getItem(`progress:${bookId}`) ?? "null") as Place | null;
  } catch {
    return null;
  }
}

function remember(bookId: string, place: Place) {
  try {
    localStorage.setItem(`progress:${bookId}`, JSON.stringify(place));
  } catch {}
}

function savedSpeed(): number {
  try {
    return Number(localStorage.getItem("speed")) || 1;
  } catch {
    return 1;
  }
}

export function PlayerProvider({ initial, children }: { initial: Book[]; children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [books, setBooks] = useState(initial);
  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState(0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeedState] = useState(1);
  const [sleep, setSleepState] = useState<Sleep>(0);
  const [sleepEnds, setSleepEnds] = useState(0);
  const [now, setNow] = useState(0);
  const [nowOpen, setNowOpen] = useState(false);

  const live = useRef({ book: null as Book | null, chapter: 0, ready: false, startAt: 0, lastSave: 0 });
  const sleepRef = useRef({ sleep: 0 as Sleep, ends: 0 });

  const currentPosition = () => (live.current.ready ? (audio.current?.currentTime ?? 0) : live.current.startAt);

  const placeOf = useCallback((b: Book) => newer(b.progress, remembered(b.id)), []);

  const save = useCallback(() => {
    const current = live.current.book;
    if (!current) return;
    const place: Place = { chapter: live.current.chapter, position: currentPosition(), updated_at: Date.now() };
    live.current.lastSave = Date.now();
    remember(current.id, place);
    setBooks((all) => all.map((b) => (b.id === current.id ? { ...b, progress: place } : b)));
    fetch("/api/progress", {
      method: "POST",
      redirect: "manual",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ book: current.id, ...place }),
    }).catch(() => {});
  }, []);

  const load = useCallback((target: Book, n: number, start: number, autoplay: boolean) => {
    const element = audio.current;
    if (!element) return;
    live.current = { ...live.current, book: target, chapter: n, ready: false, startAt: start };
    setBook(target);
    setChapter(n);
    setPosition(start);
    element.src = `/api/books/${target.id}/chapters/${n}`;
    element.addEventListener(
      "loadedmetadata",
      () => {
        element.currentTime = start;
        element.playbackRate = savedSpeed();
        live.current.ready = true;
      },
      { once: true },
    );
    element.load();
    if (autoplay) element.play().catch(() => {});
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: target.chapters[n]?.title ?? "",
        artist: target.subtitle,
        album: target.title,
        artwork: [{ src: `/api/books/${target.id}/cover`, sizes: "512x512", type: "image/png" }],
      });
    }
  }, []);

  const play = useCallback(
    (bookId: string, n?: number) => {
      const target = books.find((b) => b.id === bookId);
      if (!target) return;
      if (n === undefined && live.current.book?.id === bookId) {
        audio.current?.play().catch(() => {});
        return;
      }
      const at = n === undefined ? resumeAt(target, placeOf(target)) : { chapter: n, position: 0 };
      load(target, at.chapter, at.position, true);
      save();
    },
    [books, load, placeOf, save],
  );

  const toggle = useCallback(() => {
    const element = audio.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => {});
    else element.pause();
  }, []);

  const seek = useCallback(
    (seconds: number) => {
      const element = audio.current;
      if (!element) return;
      element.currentTime = Math.max(0, Math.min(seconds, (element.duration || seconds + 1) - 0.5));
      setPosition(element.currentTime);
      save();
    },
    [save],
  );

  const skip = useCallback((seconds: number) => seek(currentPosition() + seconds), [seek]);

  const next = useCallback(() => {
    const { book: current, chapter: n } = live.current;
    if (!current || n + 1 >= current.chapters.length) return;
    load(current, n + 1, 0, !audio.current?.paused);
    save();
  }, [load, save]);

  const previous = useCallback(() => {
    const { book: current, chapter: n } = live.current;
    if (!current) return;
    if (currentPosition() > 5 || n === 0) seek(0);
    else {
      load(current, n - 1, 0, !audio.current?.paused);
      save();
    }
  }, [load, save, seek]);

  const setSpeed = useCallback((value: number) => {
    try {
      localStorage.setItem("speed", String(value));
    } catch {}
    if (audio.current) audio.current.playbackRate = value;
    setSpeedState(value);
  }, []);

  const setSleep = useCallback((value: Sleep) => {
    const ends = typeof value === "number" && value ? Date.now() + value * 60_000 : 0;
    sleepRef.current = { sleep: value, ends };
    setSleepState(value);
    setSleepEnds(ends);
  }, []);

  useEffect(() => {
    setSpeedState(savedSpeed());
    const latest = initial
      .map((b) => ({ b, place: newer(b.progress, remembered(b.id)) }))
      .filter((x) => x.place)
      .sort((x, y) => (y.place?.updated_at ?? 0) - (x.place?.updated_at ?? 0))[0];
    const start = latest?.b ?? (initial.length === 1 ? initial[0] : undefined);
    if (start) {
      const at = resumeAt(start, latest?.place ?? null);
      load(start, at.chapter, at.position, false);
    }
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, [initial, load]);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const onTime = () => {
      setPosition(element.currentTime);
      setNow(Date.now());
      const { ends } = sleepRef.current;
      if (ends && Date.now() >= ends) {
        element.pause();
        setSleep(0);
      }
      if (!element.paused && Date.now() - live.current.lastSave > 10_000) save();
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => {
      setPlaying(false);
      save();
    };
    const onEnded = () => {
      if (sleepRef.current.sleep === "end") {
        setSleep(0);
        save();
        return;
      }
      const { book: current, chapter: n } = live.current;
      if (current && n + 1 < current.chapters.length) load(current, n + 1, 0, true);
      save();
    };
    const onError = () => {
      fetch("/api/books", { redirect: "manual" })
        .then((res) => {
          if (res.type === "opaqueredirect" || res.status === 401) location.reload();
        })
        .catch(() => {});
    };
    element.addEventListener("timeupdate", onTime);
    element.addEventListener("play", onPlay);
    element.addEventListener("pause", onPause);
    element.addEventListener("ended", onEnded);
    element.addEventListener("error", onError);
    return () => {
      element.removeEventListener("timeupdate", onTime);
      element.removeEventListener("play", onPlay);
      element.removeEventListener("pause", onPause);
      element.removeEventListener("ended", onEnded);
      element.removeEventListener("error", onError);
    };
  }, [load, save, setSleep]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        save();
        return;
      }
      if (!audio.current?.paused) return;
      fetch("/api/books", { redirect: "manual" })
        .then((res) => (res.ok ? (res.json() as Promise<Book[]>) : null))
        .then((fresh) => {
          if (!fresh) return;
          setBooks(fresh);
          const current = fresh.find((b) => b.id === live.current.book?.id);
          const mine = current && remembered(current.id);
          if (current?.progress && (!mine || current.progress.updated_at > mine.updated_at)) {
            remember(current.id, current.progress);
            const at = resumeAt(current, current.progress);
            load(current, at.chapter, at.position, false);
          }
        })
        .catch(() => {});
    };
    document.addEventListener("visibilitychange", onHide);
    addEventListener("pagehide", save);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      removeEventListener("pagehide", save);
    };
  }, [load, save]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => audio.current?.play()],
      ["pause", () => audio.current?.pause()],
      ["previoustrack", previous],
      ["nexttrack", next],
      ["seekbackward", () => skip(-15)],
      ["seekforward", () => skip(30)],
      ["seekto", (details) => seek(details.seekTime ?? 0)],
    ];
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {}
    }
  }, [next, previous, seek, skip]);

  const value = useMemo<Player>(
    () => ({
      books,
      book: book ? (books.find((b) => b.id === book.id) ?? book) : null,
      chapter,
      position,
      playing,
      speed,
      sleep,
      sleepLeft: sleepEnds ? Math.max(0, sleepEnds - (now || Date.now())) : 0,
      nowOpen,
      placeOf,
      play,
      toggle,
      seek,
      skip,
      next,
      previous,
      setSpeed,
      setSleep,
      setNowOpen,
    }),
    [
      books,
      book,
      chapter,
      position,
      playing,
      speed,
      sleep,
      sleepEnds,
      now,
      nowOpen,
      placeOf,
      play,
      toggle,
      seek,
      skip,
      next,
      previous,
      setSpeed,
      setSleep,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      {/* biome-ignore lint/a11y/useMediaCaption: an audiobook player has no captions to offer */}
      <audio ref={audio} preload="metadata" />
    </PlayerContext.Provider>
  );
}
