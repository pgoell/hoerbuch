import { hasChapter, listener, savePlace } from "@/library";

type Body = { book?: unknown; chapter?: unknown; position?: unknown; updated_at?: unknown };

export async function POST(request: Request) {
  const email = await listener();
  if (!email) return new Response(null, { status: 401 });
  const { book, chapter, position, updated_at } = (await request.json()) as Body;
  const valid =
    typeof book === "string" &&
    typeof chapter === "number" &&
    typeof position === "number" &&
    typeof updated_at === "number" &&
    position >= 0 &&
    hasChapter(book, chapter);
  if (!valid) return new Response(null, { status: 422 });
  return Response.json(savePlace(email, book, { chapter, position, updated_at }));
}
