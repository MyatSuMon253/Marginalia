import { BookDetail } from "./BookDetail";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function BookPage({ params }: PageProps) {
  const { slug } = await params;
  return <BookDetail id={slug} />;
}
