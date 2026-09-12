/** Convert stored batch time (e.g. "08:00 AM", "08:00", "08:00:00") to `<input type="time">` value (24h "08:00"). */
export function toTimeInputValue(display: string | undefined | null): string {
  if (!display?.trim()) return "";

  const trimmed = display.trim();
  const withMeridiem = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (withMeridiem) {
    let hours = parseInt(withMeridiem[1], 10);
    const minutes = withMeridiem[2];
    const meridiem = withMeridiem[3].toUpperCase();

    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;

    return `${String(hours).padStart(2, "0")}:${minutes}`;
  }

  const twentyFourHour = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (twentyFourHour) {
    const hours = parseInt(twentyFourHour[1], 10);
    const minutes = twentyFourHour[2];
    if (hours >= 0 && hours <= 23) {
      return `${String(hours).padStart(2, "0")}:${minutes}`;
    }
  }

  return "";
}

/** Convert `<input type="time">` value (24h "08:00") to stored display (e.g. "08:00 AM"). */
export function fromTimeInputValue(value: string | undefined | null): string {
  if (!value?.trim()) return "";

  const [hourPart, minutePart] = value.split(":");
  if (!hourPart || !minutePart) return "";

  let hours24 = parseInt(hourPart, 10);
  const minutes = minutePart.padStart(2, "0");
  if (Number.isNaN(hours24)) return "";

  const meridiem = hours24 >= 12 ? "PM" : "AM";
  let hours12 = hours24 % 12;
  if (hours12 === 0) hours12 = 12;

  return `${String(hours12).padStart(2, "0")}:${minutes} ${meridiem}`;
}

function timeInputToMinutes(value: string): number | null {
  if (!value?.trim()) return null;
  const [hourPart, minutePart] = value.split(":");
  if (!hourPart || !minutePart) return null;
  const hours = parseInt(hourPart, 10);
  const minutes = parseInt(minutePart, 10);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

/** Returns an error message when end is not after start; null when valid or either time is empty. */
export function validateClassTimeRange(
  start: string | undefined | null,
  end: string | undefined | null
): string | null {
  const startMinutes = timeInputToMinutes(start ?? "");
  const endMinutes = timeInputToMinutes(end ?? "");
  if (startMinutes == null || endMinutes == null) return null;
  if (endMinutes <= startMinutes) {
    return "Class end time must be after start time";
  }
  return null;
}
