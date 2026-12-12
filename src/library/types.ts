export type Chapter = { title: string; duration: number };

export type Place = { chapter: number; position: number; updated_at: number };

export type Book = {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  /** Changes when the picture is replaced, so no browser shows an old copy. */
  cover: string;
  chapters: Chapter[];
  progress: Place | null;
};
