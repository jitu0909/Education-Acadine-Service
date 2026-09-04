/** Convert stored batch time (e.g. "08:00 AM") to `<input type="time">` value (24h "08:00"). */
export function toTimeInputValue(display: string | undefined | null): string {
  if (!display?.trim()) return "";
  const match = display.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return "";

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  return `${String(hours).padStart(2, "0")}:${minutes}`;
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
