import { BookView } from "@/views";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  return <BookView id={(await params).id} />;
}
