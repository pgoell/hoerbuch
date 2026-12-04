import { library, listener } from "@/library";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await listener();
  if (!email) return new Response(null, { status: 401 });
  return Response.json(library(email));
}
