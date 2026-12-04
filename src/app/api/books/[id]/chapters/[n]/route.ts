import { chapterPath, fileResponse, listener } from "@/library";

export async function GET(request: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  if (!(await listener())) return new Response(null, { status: 401 });
  const { id, n } = await params;
  const path = chapterPath(id, Number(n));
  if (!path) return new Response(null, { status: 404 });
  return fileResponse(path, "audio/mpeg", request.headers.get("range"));
}
