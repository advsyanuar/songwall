import { Button } from "../components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ScrollArea } from "../components/ui/scroll-area";
import { useSessionHistory } from "../hooks/useSessionHistory";
import { useMemo, useState } from "react";
import type { SessionHistory, SessionSong } from "../types/song";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { flushSync } from "react-dom";
import { lookupGeniusSong } from "../hooks/useGeniusSearch";
import { Badge } from "../components/ui/badge";
import { PrinterIcon } from "@phosphor-icons/react";
import { format } from "date-fns";

const months = [
        {
            value: "january",
            label: "January",
        }, 
        {
            value: "february",
            label: "February"
        },
        {
            value: "march",
            label: "March"
        },
        {
            value: "april",
            label: "April"
        },
        {
            value: "may",
            label: "May"
        },
        {
            value: "june",
            label: "June"
        },
        {
            value: "july",
            label: "July"
        },
        {
            value: "august",
            label: "August"
        },
        {
            value: "september",
            label: "September"
        },
        {
            value: "october",
            label: "October"
        },
        {
            value: "november",
            label: "November"
        },
        {
            value: "december",
            label: "December"
        },
    ];

const SessionSheet = () => {
    const {
        sessions,
    } = useSessionHistory();
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const filterSessionByMonth = useMemo(() => {
        const filter = sessions.filter((session) => {
            const sessionDate = new Date(session.date);
            return sessionDate.getMonth() + 1 === currentMonth && sessionDate.getFullYear() === currentYear;
        });
        return filter;
    }, [sessions]);
    

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="default" size="default">Sessions</Button>} />
      <SheetContent className="min-w-screen">
        <SheetHeader>
          <SheetTitle>Sessions</SheetTitle>
          <SheetDescription>All sessions saved.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-6 px-4">
            <Select items={months} defaultValue={months[currentMonth - 1].value}>
                <SelectTrigger className="w-45">
                    <SelectValue placeholder={months[currentMonth - 1].label} />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                    {months.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                        {month.label}
                        </SelectItem>
                    ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
            <ScrollArea className="h-[calc(100vh-200px)]">
                <div className="flex flex-col gap-2">
                    <Accordion className="max-w-lg rounded-xs border">
                        {filterSessionByMonth.map((session) => (
                            <SessionItem key={session.id} session={session} />
                        ))}
                    </Accordion>
                </div>
            </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  )
}

type SessionItemProps = {
    session: SessionHistory;
}

const SessionItem = ({ session }: SessionItemProps) => {
  const [printingSession, setPrintingSession] = useState<SessionHistory | null>(null);

    const getDayByDate = (date: string) => {
        const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
        const day = new Date(date).getDay();
        return days[day];
    }

  const handleOpenLyrics = async (song: SessionSong) => {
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
    } catch {
      popup?.close();
    }
  };

  const handlePrintSession = (session: SessionHistory) => {
    flushSync(() => {
      setPrintingSession(session);
    });
    window.print();
    setPrintingSession(null);
  };

    return(
        <>
            <AccordionItem
                value={session.id}
                className="border-b px-4 last:border-b-0"
            >
                <AccordionTrigger render={
                    <div className="flex items-center w-full justify-between">
                        <div className="flex flex-col items-start gap-1">
                            <h1 className="text-lg uppercase font-bold">{getDayByDate(session.date)} - {new Date(session.date).getDate()}</h1>
                            <Badge variant="secondary">{session.songs.length} song(s)</Badge>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() => handlePrintSession(session)}
                        >
                        <PrinterIcon />
                    </Button>
                    </div>
                }>
                </AccordionTrigger>
                <AccordionContent>
                    {session.songs.map((song, idx) => (
                      <li
                        key={`${session.id}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 py-1"
                      >
                        <button
                          type="button"
                          onClick={() => void handleOpenLyrics(song)}
                          className="cursor-pointer text-left font-medium hover:underline"
                        >
                          {idx + 1}. {song.title}
                        </button>
                        <span className="text-xs text-muted-foreground">
                          {song.artist}
                          {song.album ? ` · ${song.album}` : ""}
                        </span>
                      </li>
                    ))}
                </AccordionContent>
            </AccordionItem>
             {printingSession && (
                <div className="hidden print:block">
                    <div className="mb-4 border-b pb-3">
                    <h1 className="text-xl font-bold">
                        Session Setlist
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        {printingSession.songs.length} song
                        {printingSession.songs.length === 1 ? "" : "s"} · Saved{" "}
                        {format(new Date(printingSession.savedAt), "PPp")}
                    </p>
                    </div>
        
                    <ol className="flex flex-col gap-2 text-sm">
                    {[...printingSession.songs]
                        .sort((a, b) => a.order - b.order)
                        .map((song, idx) => (
                        <li
                            key={`print-${printingSession.id}-${idx}`}
                            className="flex items-baseline justify-between gap-4 border-b pb-1.5"
                        >
                            <span className="font-semibold">
                            {idx + 1}. {song.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                            {song.artist}
                            {song.album ? ` · ${song.album}` : ""}
                            </span>
                        </li>
                        ))}
                    </ol>
                </div>
            )}
        </>
            
    )
}
export default SessionSheet;