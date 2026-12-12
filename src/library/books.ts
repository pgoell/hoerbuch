import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Chapter } from "./types";

type BookFile = {
  title: string;
  subtitle?: string;
  color?: string;
  chapters: (Chapter & { file: string })[];
};

export const booksDir = () => process.env.BOOKS_DIR ?? "/data/books";

const validId = (id: string) => /^[a-z0-9][a-z0-9-]*$/.test(id);

export function readBook(id: string): BookFile | null {
  if (!validId(id)) return null;
  const path = join(booksDir(), id, "book.json");
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as BookFile;
}

export function bookIds(): string[] {
  return readdirSync(booksDir())
    .filter((id) => validId(id) && existsSync(join(booksDir(), id, "book.json")))
    .sort();
}

export function chapterPath(id: string, chapter: number): string | null {
  const file = readBook(id)?.chapters[chapter]?.file;
  return file ? join(booksDir(), id, file) : null;
}

export function coverPath(id: string): string | null {
  return readBook(id) ? join(booksDir(), id, "cover.png") : null;
}
