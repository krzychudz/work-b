import { describe, expect, it } from "vitest";
import { formatNearestBooking, nearestBooking } from "./index";

const slot = (id: string, startsAt: string, endsAt: string, status = "confirmed", roomId = "1") => ({ id, roomId, startsAt, endsAt, status });
const now = new Date("2026-12-17T09:00:00Z");

describe("nearestBooking", () => {
  it("picks the earliest start regardless of input order", () => {
    const later = slot("later", "2026-12-19T10:00:00Z", "2026-12-19T11:00:00Z");
    const sooner = slot("sooner", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z");
    expect(nearestBooking([later, sooner], "1", now)?.id).toBe("sooner");
    expect(nearestBooking([sooner, later], "1", now)?.id).toBe("sooner");
  });
  it("compares instants, not strings", () => {
    const a = slot("a", "2026-12-18T10:00:00+02:00", "2026-12-18T11:00:00+02:00");
    const b = slot("b", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    expect(nearestBooking([b, a], "1", now)?.id).toBe("a");
  });
  it("ignores cancelled bookings and other rooms", () => {
    const cancelled = slot("c", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", "cancelled");
    const other = slot("o", "2026-12-18T07:00:00Z", "2026-12-18T08:00:00Z", "confirmed", "2");
    const ok = slot("ok", "2026-12-20T10:00:00Z", "2026-12-20T11:00:00Z");
    expect(nearestBooking([cancelled, other, ok], "1", now)?.id).toBe("ok");
  });
  it("treats a running meeting as the nearest one", () => {
    const running = slot("run", "2026-12-17T08:30:00Z", "2026-12-17T09:30:00Z");
    const next = slot("next", "2026-12-17T12:00:00Z", "2026-12-17T13:00:00Z");
    expect(nearestBooking([next, running], "1", now)?.id).toBe("run");
  });
  it("skips a booking that ends exactly now and past ones", () => {
    const endedNow = slot("e", "2026-12-17T08:00:00Z", "2026-12-17T09:00:00Z");
    const past = slot("p", "2026-12-01T08:00:00Z", "2026-12-01T09:00:00Z");
    expect(nearestBooking([endedNow, past], "1", now)).toBeNull();
  });
  it("returns null without bookings", () => { expect(nearestBooking([], "1", now)).toBeNull(); });
});

describe("formatNearestBooking", () => {
  it("formats day and hours in the office time zone", () => {
    expect(formatNearestBooking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
    expect(formatNearestBooking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Lisbon")).toBe("18 gru, 09:00–10:00");
  });
  it("moves to the next day when the office time zone is past midnight", () => {
    expect(formatNearestBooking("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Warsaw")).toBe("19 gru, 00:30–01:30");
    expect(formatNearestBooking("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Lisbon")).toBe("18 gru, 23:30–00:30");
  });
  it("respects daylight saving time", () => {
    expect(formatNearestBooking("2026-07-01T09:00:00Z", "2026-07-01T10:00:00Z", "Europe/Warsaw")).toBe("1 lip, 11:00–12:00");
    expect(formatNearestBooking("2026-07-01T09:00:00Z", "2026-07-01T10:00:00Z", "Europe/Lisbon")).toBe("1 lip, 10:00–11:00");
  });
});
