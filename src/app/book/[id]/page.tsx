import { Shell } from "@/views";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  return <Shell bookId={(await params).id} />;
}
