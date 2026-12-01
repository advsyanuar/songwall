import { useRef, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import {
  ArrowClockwiseIcon,
  CalendarIcon,
  FloppyDiskIcon,
  PlusIcon,
  XIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import { SiteHeader } from "./components/site-header";
import { Button } from "./components/ui/button";
import { Calendar } from "./components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { ScrollArea } from "./components/ui/scroll-area";
import { useSessionHistory } from "./hooks/useSessionHistory";
import { useTracklist } from "./hooks/useTracklist";
import { AddSongsPage } from "./pages/add-songs-page";
import NewSection from "./sections/new-section";
import CursorGrid from "./components/cursor-grid";
import { getDayWithSuffix, isValidDate } from "./lib/utils";
import { ButtonGroup } from "./components/ui/button-group";
import SessionSheet from "./sections/session-sheet";


function TracklistHomePage() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  const [month, setMonth] = useState<Date | undefined>(() => new Date());

  const {
    data: songs,
    isLoading,
    isFetching,
    isError,
    error,
    removeSong,
    clearTracklist,
    isClearing,
    updateSong,
    reorderSongs,
  } = useTracklist();

  const handleClearList = () => {
    if (songs.length === 0 || isClearing) return;
    if (window.confirm("Are you sure you want to clear all songs from the list?")) {
      clearTracklist();
    }
  };
  const songTotal = songs.length;
  const { day } = getDayWithSuffix(date);
  const monthYear = date && isValidDate(date) ? format(date, "MMMM yyyy") : "";

  const {
    saveSession,
    isSaving,
  } = useSessionHistory();


  const handleSaveSession = () => {
    if (!date || songs.length === 0) return;
    const dateStr = format(date, "yyyy-MM-dd");
    saveSession({ date: dateStr, songs });
  };
  const dateRef = useRef<HTMLButtonElement>(null);


  return (
    <div className="w-full flex flex-col gap-3 p-3 sm:p-6 md:p-8 print:p-0">
      <div className="flex items-center justify-between w-full">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  id="date-picker"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Select date"
                  className="border-b font-light text-sm"
                  hidden
                  ref={dateRef}
                >
                  <CalendarIcon />
                  <span className="sr-only">Select date</span>
                </Button>
              }
            />
            <PopoverContent
              className="w-auto max-w-[calc(100vw-2rem)] overflow-hidden p-0"
              align="end"
              alignOffset={-8}
              sideOffset={10}
            >
              <Calendar
                mode="single"
                selected={date}
                month={month}
                onMonthChange={setMonth}
                onSelect={(selectedDate) => {
                  setDate(selectedDate);
                  if (selectedDate) setMonth(selectedDate);
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
          <div>
            <span className="flex cursor-pointer items-start" onClick={() => dateRef.current?.click()}>
              <h1 className="text-5xl font-bold sm:text-7xl md:text-8xl">{day}</h1>
            </span>
            <h2 className="text-base font-semibold uppercase sm:text-xl">{monthYear}</h2>
          </div>
          <ButtonGroup>
            <Button size="icon" variant="default" onClick={() => navigate("/add")}><PlusIcon /></Button>
            <SessionSheet />
          </ButtonGroup>
      </div>
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <ScrollArea className="h-[65svh] min-h-60 w-full min-w-0 sm:h-150">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading tracklist...
              </p>
            ) : isError ? (
              <p className="text-sm text-destructive">
                Failed to load tracklist:{" "}
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            ) : (
              <NewSection
                songs={songs}
                onRemove={(id) => removeSong(id)}
                onUpdate={(id, updates) => updateSong({ id, updates })}
                onReorder={(fromIndex, toIndex) =>
                  reorderSongs({ fromIndex, toIndex })
                }
              />
            )}
          </ScrollArea>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <span className="font-semibold">
              {isFetching && !isLoading ? <ArrowClockwiseIcon className="animate-spin" /> : ""}
            </span>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-center gap-2 bg-secondary px-4 py-2.5 text-base font-bold tracking-wider uppercase text-foreground sm:w-auto sm:px-8 sm:py-3 sm:text-2xl disabled:opacity-50"
              disabled={songs.length === 0 || isClearing}
              onClick={handleClearList}
            >
              <XIcon /> {isClearing ? "Clearing..." : "Clear List"}
            </button>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-center gap-2 bg-primary px-4 py-2.5 text-base font-bold tracking-wider uppercase text-primary-foreground sm:w-auto sm:px-8 sm:py-3 sm:text-2xl disabled:opacity-50"
              disabled={isSaving || songs.length === 0 || !date}
              onClick={handleSaveSession}
            >
              <FloppyDiskIcon /> {isSaving ? "Saving..." : "Save Session"} ({songTotal})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <div className="flex min-h-dvh flex-col print:min-h-0 relative">
      <CursorGrid
        cellSize={92}
        color="#10b981"
        highlight="area"
        gridStyle="lines"
        radius={140}
        holdTime={400}
        gridColor="#DDDDDD"
        fadeDuration={800}
        fillOpacity={0.08}
        gridOpacity={0.28}
        spotlight={0.8}
        clickPulse
        className="w-full h-full"
      >
        <SiteHeader />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<TracklistHomePage />} />
            <Route path="/add" element={<AddSongsPage />} />
          </Routes>
        </main>
      </CursorGrid>
    </div>
  );
}

export default App;
