import { createReadStream, statSync } from "node:fs";
import { Readable } from "node:stream";

export function parseRange(header: string | null, size: number): [number, number] | null {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match || (match[1] === "" && match[2] === "")) return null;
  const [, from = "", to = ""] = match;
  const start = from === "" ? Math.max(0, size - Number(to)) : Number(from);
  const end = from === "" || to === "" ? size - 1 : Math.min(Number(to), size - 1);
  return start <= end && start < size ? [start, end] : null;
}

export function fileResponse(path: string, type: string, range: string | null): Response {
  const size = statSync(path).size;
  const headers = {
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=86400",
    "Content-Type": type,
  };
  const wanted = parseRange(range, size);
  if (range && !wanted) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const [start, end] = wanted ?? [0, size - 1];
  const body = Readable.toWeb(createReadStream(path, { start, end })) as ReadableStream;
  return new Response(body, {
    status: wanted ? 206 : 200,
    headers: {
      ...headers,
      "Content-Length": String(end - start + 1),
      ...(wanted ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}),
    },
  });
}
