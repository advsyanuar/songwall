import { DotsSixVerticalIcon, MusicNoteIcon, TrashIcon } from '@phosphor-icons/react'
import type { SortableProps } from '../types/general'
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import { type ComponentProps } from 'react';
import type { Song, SongId } from '../types/song';
import { DragDropProvider } from '@dnd-kit/react';
import { lookupGeniusSong } from '../hooks/useGeniusSearch';
import { Button } from '../components/ui/button';

type DragEndHandler = NonNullable<
  ComponentProps<typeof DragDropProvider>["onDragEnd"]
>;

const SongItemSortable = ({
  id,
  index,
  song,
  onRemove,
  onOpenLyrics
}: SortableProps) => {
  const { ref, handleRef, isDragging } = useSortable({ id, index });

  return (
    <div ref={ref} className={`${isDragging ? 'opacity-60' : ''} flex w-full min-w-0 flex-wrap items-center justify-between gap-2 py-1 uppercase`}>
      <div className='flex min-w-0 flex-1 items-center gap-2 sm:gap-4'>
        <button
          ref={handleRef}
          type='button'
          aria-label={`Drag to reorder ${song.title}`}
          className='size-6 shrink-0 cursor-grab active:cursor-grabbing sm:size-8'
        >
          <DotsSixVerticalIcon className='size-4' />
        </button>
        {song.album_image_link ? (
          <img
            src={song.album_image_link}
            alt=''
            className='aspect-square size-10 shrink-0 object-cover sm:size-14'
          />
        ) : (
          <div
            className='flex aspect-square size-10 shrink-0 items-center justify-center bg-muted text-muted-foreground sm:size-14'
            aria-hidden='true'
          >
            <MusicNoteIcon className='size-5' />
          </div>
        )}
        <hgroup
          onClick={() => onOpenLyrics(song)}
          className='flex min-w-0 cursor-pointer flex-col gap-0.5 font-bold hover:underline sm:flex-row sm:items-end sm:gap-4'
        >
          <h2 className='wrap-break-word text-xl leading-tight text-foreground sm:text-5xl md:text-7xl'>{song.title}</h2>
          <h3 className='wrap-break-word text-sm leading-tight text-muted-foreground sm:text-xl md:text-6xl'>{song.artist}</h3>
        </hgroup>
      </div>
      <Button
        variant='destructive'
        size='icon-sm'
        aria-label={`Remove ${song.title}`}
        className='shrink-0 sm:size-11'
        onClick={() => onRemove?.(song.id)}
      >
        <TrashIcon className='size-5' />
      </Button>
    </div>
  )
}

type TracklistSectionProps = {
  songs: Song[];
  onRemove?: (id: SongId) => void;
  onUpdate?: (id: SongId, updates: Partial<Omit<Song, "id">>) => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
};
const NewSection = ({
  songs,
  onRemove,
  onUpdate,
  onReorder,
}: TracklistSectionProps) => {
  const handleOpenLyrics = async (song: Song) => {
    if (song.lyrics_url) {
      window.open(song.lyrics_url, "_blank", "noopener,noreferrer");
      return;
    }

    const popup = window.open("about:blank", "_blank");
    try {
      const hit = await lookupGeniusSong(song.title, song.artist);
      if (!hit?.lyrics_url) {
        popup?.close();
        return;
      }

      if (popup) {
        popup.opener = null;
        popup.location.href = hit.lyrics_url;
      } else {
        window.open(hit.lyrics_url, "_blank", "noopener,noreferrer");
      }

      onUpdate?.(song.id, {
        lyrics_url: hit.lyrics_url,
        ...(hit.album ? { album: hit.album } : {}),
        ...(hit.album_image_link
          ? { album_image_link: hit.album_image_link }
          : {}),
      });
    } catch {
      popup?.close();
    }
  };

  const handleDragEnd: DragEndHandler = (event) => {
    if (event.canceled) return;
    const { source } = event.operation;
    if (!source || !isSortable(source)) return;

    const fromIndex = source.initialIndex;
    const toIndex = source.index;
    if (fromIndex !== toIndex) {
      onReorder?.(fromIndex, toIndex);
    }
  };
  return (
    <DragDropProvider onDragEnd={handleDragEnd}>
        <div className='flex flex-col items-start w-full'>
            {songs.map((song, index) => (
                <SongItemSortable key={song.id} id={song.id} index={index} song={song} onUpdate={onUpdate} onRemove={onRemove} onOpenLyrics={(s) => void handleOpenLyrics(s)} />
            ))}
        </div>
    </DragDropProvider>
  )
}

export default NewSection