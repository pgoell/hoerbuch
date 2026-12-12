import { describe, expect, it } from "vitest";
import type { Book } from "@/library";
import { chapterName, clock, listened, minutes, resumeAt } from "@/player/format";

const book: Book = {
  id: "b",
  title: "B",
  subtitle: "",
  color: "#000",
  chapters: [
    { title: "Titel", duration: 5 },
    { title: "1. Eins", duration: 100 },
    { title: "2. Zwei", duration: 200 },
  ],
  cover: "",
  progress: null,
};

describe("format", () => {
  it("writes a clock with hours only when needed", () => {
    expect(clock(65)).toBe("1:05");
    expect(clock(3725)).toBe("1:02:05");
  });

  it("writes minutes and hours in German", () => {
    expect(minutes(10)).toBe("1 Min.");
    expect(minutes(90 * 60)).toBe("1 Std. 30 Min.");
  });

  it("adds up the chapters before the place", () => {
    expect(listened(book, { chapter: 2, position: 10 })).toBe(115);
  });

  it("moves past a chapter heard to its end", () => {
    expect(resumeAt(book, { chapter: 1, position: 99, updated_at: 0 })).toEqual({ chapter: 2, position: 0 });
    expect(resumeAt(book, { chapter: 2, position: 199, updated_at: 0 })).toEqual({ chapter: 2, position: 199 });
  });

  it("drops the number from a chapter title", () => {
    expect(chapterName("12. Der Spiegel")).toBe("Der Spiegel");
  });
});
