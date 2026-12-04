import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { parseRange } from "@/library/file-response";
import { placesOf, savePlace } from "@/library/progress";

describe("savePlace", () => {
  beforeEach(() => {
    process.env.PROGRESS_FILE = join(mkdtempSync(join(tmpdir(), "hoerbuch-")), "progress.json");
  });

  it("keeps the newer place", () => {
    savePlace("a@x", "book", { chapter: 3, position: 10, updated_at: 2000 });
    const kept = savePlace("a@x", "book", { chapter: 1, position: 0, updated_at: 1000 });
    expect(kept.chapter).toBe(3);
    expect(placesOf("a@x").book?.chapter).toBe(3);
  });

  it("keeps listeners apart", () => {
    savePlace("a@x", "book", { chapter: 3, position: 10, updated_at: 2000 });
    expect(placesOf("b@x")).toEqual({});
  });
});

describe("parseRange", () => {
  it("reads the forms a browser sends", () => {
    expect(parseRange("bytes=0-99", 1000)).toEqual([0, 99]);
    expect(parseRange("bytes=900-", 1000)).toEqual([900, 999]);
    expect(parseRange("bytes=-100", 1000)).toEqual([900, 999]);
  });

  it("refuses a range past the end", () => {
    expect(parseRange("bytes=2000-", 1000)).toBeNull();
    expect(parseRange(null, 1000)).toBeNull();
  });
});
