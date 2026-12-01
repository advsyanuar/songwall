export { cn } from "cn"


export function isValidDate(date: Date | undefined): date is Date {
  return Boolean(date && !Number.isNaN(date.getTime()));
}

export function getDayWithSuffix(date: Date | undefined): { day: string; suffix: string } {
  if (!date || !isValidDate(date)) return { day: "--", suffix: "" };
  const dayNum = date.getDate();
  const j = dayNum % 10;
  const k = dayNum % 100;
  let suffix = "th";
  if (j === 1 && k !== 11) {
    suffix = "st";
  } else if (j === 2 && k !== 12) {
    suffix = "nd";
  } else if (j === 3 && k !== 13) {
    suffix = "rd";
  }
  return { day: String(dayNum), suffix };
}
