import type { Song, SongId } from "./song";

export type SortableProps = {
  id: SongId;
  index: number;
  song: Song;
  onRemove?: (id: SongId) => void;
  onUpdate?: (id: SongId, updates: Partial<Omit<Song, "id">>) => void;
  onOpenLyrics: (song: Song) => void;
};