export function todayIso(): string { return new Date().toISOString().slice(0, 10); }
export function formatDate(date: string): string { return new Intl.DateTimeFormat("pl-PL", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`)); }

export function formatBookingTime(value: string): string {
  return new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function formatBookingRange(startsAt: string, endsAt: string): string {
  return `${formatBookingTime(startsAt)}–${formatBookingTime(endsAt)}`;
}

export function toOfficeDate(value: string | Date, officeTimeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: officeTimeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}

export type BookingSlot = { roomId: string; startsAt: string; endsAt: string; status: string };

/** Earliest confirmed booking of the room that has not ended yet (a running one counts). */
export function nearestBooking<T extends BookingSlot>(bookings: readonly T[], roomId: string, now: Date): T | null {
  let best: T | null = null;
  for (const booking of bookings) {
    if (booking.roomId !== roomId || booking.status !== "confirmed") continue;
    if (new Date(booking.endsAt).getTime() <= now.getTime()) continue;
    if (best === null || new Date(booking.startsAt).getTime() < new Date(best.startsAt).getTime()) best = booking;
  }
  return best;
}

/** Formats e.g. "18 gru, 10:00–11:00" in the given (office) time zone. */
export function formatNearestBooking(startsAt: string, endsAt: string, timeZone: string): string {
  const day = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", timeZone }).format(new Date(startsAt));
  const time = new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
  return `${day.replace(/\.$/, "")}, ${time.format(new Date(startsAt))}–${time.format(new Date(endsAt))}`;
}
