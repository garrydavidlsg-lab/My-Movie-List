
export type ContentType = "movie" | "series" | "anime" | "manga";

export const contentTypes: ContentType[] = ["movie", "series", "anime", "manga"];

export type ContentStatus =
  | "Watching"
  | "Completed"
  | "On Hold"
  | "Dropped"
  | "To Watch";

export const contentStatuses: ContentStatus[] = [
  "Watching",
  "Completed",
  "On Hold",
  "Dropped",
  "To Watch",
];

export interface ContentItem {
  id: string;
  userId: string;
  title: string;
  type: ContentType;
  status: ContentStatus;
  imageUrl?: string;
  imageHint?: string;
  rating?: number;
  // For Series/Anime
  totalEpisodes?: number;
  watchedEpisodes?: number;
  currentSeason?: number;
  // For Manga
  totalChapters?: number;
  readChapters?: number;
}
