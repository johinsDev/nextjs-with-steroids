import { format, isToday, isValid, isYesterday, parseISO } from "date-fns";

export function formatSessionDate(timestamp: Date) {
  const date = new Date(timestamp);

  if (isToday(date)) {
    return `Today, ${format(date, "h:mm a")}`;
  }

  if (isYesterday(date)) {
    return `Yesterday, ${format(date, "h:mm a")}`;
  }

  return format(date, "MM/dd/yyyy, h:mm a");
}

export function formatDateTime(timestamp?: string) {
  if (!timestamp) return "recently";

  try {
    const date = typeof timestamp === "string" ? parseISO(timestamp) : new Date(timestamp);

    if (!isValid(date)) return "recently";

    return format(date, "MMMM d, yyyy 'at' h:mm a zzz");
  } catch {
    return "recently";
  }
}
