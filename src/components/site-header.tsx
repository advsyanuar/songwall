import { MoonIcon, SunIcon } from "@phosphor-icons/react";
import { useTheme } from "../hooks/use-theme";
import { Button } from "./ui/button";

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-end border-b bg-background/95 px-4 backdrop-blur print:hidden sm:h-14 sm:px-6 md:px-8">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={label}
        onClick={toggleTheme}
      >
        {isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
      </Button>
    </header>
  );
}
