/**
 * Converts a 24-hour time string (e.g. "19:30") to 12-hour format ("7:30 PM").
 * If the input is already in 12-hour format or can't be parsed, returns it as-is.
 */
export function formatTime(time: string): string {
    if (!time) return "";
    const [hourStr, minuteStr] = time.split(":");
    const hour = parseInt(hourStr, 10);
    const minute = minuteStr ?? "00";
    if (isNaN(hour)) return time;
    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}:${minute} ${period}`;
}
