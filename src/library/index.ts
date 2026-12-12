import { statSync } from "node:fs";
import { join } from "node:path";
import { headers } from "next/headers";
import { bookIds, booksDir, chapterPath, coverPath, readBook } from "./books";
import { fileResponse } from "./file-response";
import { placesOf, savePlace } from "./progress";
import type { Book } from "./types";

export type { Book, Chapter, Place } from "./types";
export { chapterPath, coverPath, fileResponse, savePlace };

/** The signed-in listener: Caddy sets the header after oauth2-proxy admits them. */
export async function listener(): Promise<string | null> {
  const email = (await headers()).get("x-auth-request-email") ?? process.env.DEV_EMAIL;
  return email ? email.toLowerCase() : null;
}

export function library(email: string): Book[] {
  const places = placesOf(email);
  return bookIds().flatMap((id) => {
    const book = readBook(id);
    if (!book) return [];
    return [
      {
        id,
        title: book.title,
        subtitle: book.subtitle ?? "",
        color: book.color ?? "#1d2a4a",
        cover: `/api/books/${id}/cover?v=${Math.floor(statSync(join(booksDir(), id, "cover.png")).mtimeMs)}`,
        chapters: book.chapters.map(({ title, duration }) => ({ title, duration })),
        progress: places[id] ?? null,
      },
    ];
  });
}

export function hasChapter(id: string, chapter: number): boolean {
  return Number.isInteger(chapter) && chapter >= 0 && chapter < (readBook(id)?.chapters.length ?? 0);
}
