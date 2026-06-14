export interface Book {
  slug: string;
  title: string;
  author: string;
  rating: number;
  reviewCount: number;
  description: string;
  content: string;
  genre: string;
  publishedYear: number;
  isbn?: string;
}

export const books: Book[] = [
  {
    slug: "the-name-of-the-wind",
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    rating: 4.5,
    reviewCount: 3,
    description:
      "The tale of Kvothe, a legendary figure recounting his life from impoverished childhood to the most famous magician of his age.",
    content:
      "A masterful work of fantasy that reads like music. Rothfuss crafts prose that is both lyrical and precise, drawing the reader into a world that feels as real as our own. The frame narrative — Kvothe telling his own story — adds depth and mystery to every chapter.",
    genre: "Fantasy",
    publishedYear: 2007,
    isbn: "978-0-7564-0589-2",
  },
  {
    slug: "dune",
    title: "Dune",
    author: "Frank Herbert",
    rating: 4.5,
    reviewCount: 2,
    description:
      "Set on the desert planet Arrakis, Dune is the story of Paul Atreides and his destiny amid political intrigue, ecology, and mysticism.",
    content:
      "A towering achievement in world-building. Herbert's vision of Arrakis — its ecology, its politics, its religion — is unmatched in its density and coherence. The book operates on multiple levels: a coming-of-age story, a political thriller, and a meditation on power and prophecy.",
    genre: "Science Fiction",
    publishedYear: 1965,
    isbn: "978-0-441-17271-9",
  },
  {
    slug: "the-little-prince",
    title: "The Little Prince",
    author: "Antoine de Saint-Exupéry",
    rating: 5,
    reviewCount: 1,
    description:
      "A pilot stranded in the desert meets a young prince from a distant asteroid, who teaches him what is essential in life.",
    content:
      "A deceptively simple story that unfolds into a profound meditation on love, loss, and what it means to see with the heart. The illustrations are inseparable from the text, and together they create something that speaks to both children and adults — though perhaps more truly to adults who remember what it was like to be children.",
    genre: "Fiction",
    publishedYear: 1943,
    isbn: "978-0-15-601219-5",
  },
];

export function getBookBySlug(slug: string): Book | undefined {
  return books.find((b) => b.slug === slug);
}
