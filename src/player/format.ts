import type { Book, Place } from "@/library";

export function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(whole / 3600);
  const m = Math.floor(whole / 60) % 60;
  const s = String(whole % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

export function minutes(seconds: number): string {
  const m = Math.max(1, Math.round(seconds / 60));
  return m >= 60 ? `${Math.floor(m / 60)} Std. ${m % 60} Min.` : `${m} Min.`;
}

export const total = (book: Book) => book.chapters.reduce((sum, c) => sum + c.duration, 0);

export function listened(book: Book, place: Pick<Place, "chapter" | "position"> | null): number {
  if (!place) return 0;
  const before = book.chapters.slice(0, place.chapter).reduce((sum, c) => sum + c.duration, 0);
  return before + place.position;
}

export function newer(a: Place | null, b: Place | null): Place | null {
  if (!a || !b) return a ?? b;
  return a.updated_at >= b.updated_at ? a : b;
}

/** Where listening resumes: a chapter heard to its end moves on to the next one. */
export function resumeAt(book: Book, place: Place | null): { chapter: number; position: number } {
  if (!place) return { chapter: 0, position: 0 };
  const length = book.chapters[place.chapter]?.duration ?? 0;
  if (place.position >= length - 2 && place.chapter + 1 < book.chapters.length) {
    return { chapter: place.chapter + 1, position: 0 };
  }
  return { chapter: place.chapter, position: place.position };
}

export const chapterName = (title: string) => title.replace(/^\d+\.\s*/, "");
