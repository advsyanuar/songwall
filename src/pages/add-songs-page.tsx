import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  FloppyDiskIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button } from "../components/ui/button";
import { lookupGeniusSong } from "../hooks/useGeniusSearch";
import { useTracklist } from "../hooks/useTracklist";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../components/ui/input-group";
import { Badge } from "../components/ui/badge";
import { bands, type Band } from "../constants/bands";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "../components/ui/combobox";
import { ScrollArea } from "../components/ui/scroll-area";

type SongRowDraft = {
  key: number;
  title: string;
  artist: string;
};

export function AddSongsPage() {
  const navigate = useNavigate();
  const { addSongs, isAddingBatch } = useTracklist();

  const [rows, setRows] = useState<SongRowDraft[]>([
    { key: 1, title: "", artist: "Green Day" },
  ]);
  const [nextKey, setNextKey] = useState(2);
  const [isResolvingLyrics, setIsResolvingLyrics] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { key: nextKey, title: "", artist: "Green Day" },
    ]);
    setNextKey((k) => k + 1);
  };

  const removeRow = (key: number) => {
    setRows((prev) =>
      prev.length > 1 ? prev.filter((r) => r.key !== key) : prev
    );
  };

  const updateRow = (
    key: number,
    patch: Partial<Omit<SongRowDraft, "key">>
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row))
    );
  };

  const validRows = rows.filter((row) => row.title.trim().length > 0);
  const isSubmitting = isResolvingLyrics || isAddingBatch;

  const handleSaveAll = async () => {
    if (validRows.length === 0 || isSubmitting) return;
    setSubmitError(null);
    setIsResolvingLyrics(true);

    try {
      const payload = await Promise.all(
        validRows.map(async (row) => {
          const title = row.title.trim();
          const artist = row.artist.trim() || "Unknown Artist";
          const hit = await lookupGeniusSong(title, artist).catch(() => null);

          return {
            title,
            artist,
            album: hit?.album,
            album_image_link: hit?.album_image_link,
            lyrics_url: hit?.lyrics_url,
          };
        })
      );

      addSongs(payload, {
        onSuccess: () => {
          navigate("/");
        },
        onError: (err) => {
          setSubmitError(
            err instanceof Error ? err.message : "Failed to save songs"
          );
        },
      });
    } finally {
      setIsResolvingLyrics(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-3 sm:p-6 md:p-8 relative">
      <div className="mb-6 flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate("/")}
        >
          <ArrowLeftIcon /> Back
        </Button>
        <h1 className="text-lg font-bold tracking-tight">Add Songs</h1>
      </div>
      
      <ScrollArea className="min-h-[80vh] flex flex-col gap-3 overflow-hidden scrollbar-none">
          {rows.map((row, index) => (
            
            <div
              key={row.key}
              className="flex items-center gap-1.5"
            >
                <InputGroup className="h-full">
                  <InputGroupAddon align="inline-start"><Badge variant="default">{index + 1}</Badge></InputGroupAddon>
                  <InputGroupInput placeholder="Song title..." className="text-sm" value={row.title} onChange={(e) => updateRow(row.key, { title: e.target.value })}/>
                  <InputGroupAddon align="inline-end">
                    <Combobox items={bands} value={row.artist} onValueChange={(value) => updateRow(row.key, { artist: value || "Unknown" })}>
                      <ComboboxInput placeholder="Band" size={8} className="text-xs" />
                      <ComboboxContent>
                        <ComboboxEmpty>No items found.</ComboboxEmpty>
                        <ComboboxList>
                          {(item: Band) => (
                            <ComboboxItem key={item.value} className="text-xs" value={item.label}>
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </InputGroupAddon>
                </InputGroup>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  className="shrink-0 self-end sm:self-auto"
                  disabled={rows.length === 1}
                  aria-label={`Remove row ${index + 1}`}
                  onClick={() => removeRow(row.key)}
                >
                  <TrashIcon />
                </Button>
              </div>
          ))}
      </ScrollArea>
      
      {submitError && (
        <p className="mt-3 text-sm text-destructive">{submitError}</p>
      )}

      <div className="absolute w-full bottom-0 left-0 right-0 flex gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className=" sm:w-auto"
          onClick={addRow}
        >
          <PlusCircleIcon /> Add Another Row
        </Button>

        <Button
          type="button"
          variant="default"
          size="sm"
          className="sm:w-auto"
          disabled={validRows.length === 0 || isSubmitting}
          onClick={() => void handleSaveAll()}
        >
          <FloppyDiskIcon />{" "}
          {isSubmitting
            ? "Saving..."
            : `Save ${validRows.length || ""} Song${validRows.length === 1 ? "" : "s"}`}
        </Button>
      </div>
    </div>
  );
}
