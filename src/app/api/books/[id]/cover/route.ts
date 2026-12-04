import { coverPath, fileResponse, listener } from "@/library";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await listener())) return new Response(null, { status: 401 });
  const path = coverPath((await params).id);
  return path ? fileResponse(path, "image/png", null) : new Response(null, { status: 404 });
}
