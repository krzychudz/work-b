import React from "react";
import { render, screen, within, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminPage from "../components/AdminPage";

const api = vi.hoisted(() => ({ getRooms: vi.fn(), getBookings: vi.fn(), getOffices: vi.fn() }));
vi.mock("@rezerwo/api-client", () => api);

const room = (id: string, name: string, office: string) => ({ id, name, office, capacity: 4, equipment: null, hourlyRateMinor: 1000, weeklyBookingCount: 0 });
const booking = (id: string, roomId: string, office: string, startsAt: string, endsAt: string, status = "confirmed") => ({ id, roomId, roomName: roomId, office, startsAt, endsAt, title: `T${id}`, attendees: 2, status });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-17T09:00:00Z") });
  api.getRooms.mockResolvedValue([room("1", "Wisła", "Warszawa"), room("2", "Odra", "Warszawa"), room("7", "Tejo", "Lizbona")]);
  api.getOffices.mockResolvedValue([
    { id: "1", code: "WAW", name: "Warszawa", timeZone: "Europe/Warsaw" },
    { id: "2", code: "LIS", name: "Lizbona", timeZone: "Europe/Lisbon" },
  ]);
  api.getBookings.mockResolvedValue([
    booking("b", "1", "Warszawa", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z"),
    booking("c", "1", "Warszawa", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "cancelled"),
    booking("a", "1", "Warszawa", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
    booking("t", "7", "Lizbona", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z"),
  ]);
});
afterEach(() => { vi.useRealTimers(); vi.clearAllMocks(); });

const roomsTable = () => within(screen.getByRole("heading", { name: "Sale biura" }).closest("section")!).getByRole("table");

describe("admin page", () => {
  it("shows the two manager screens", async () => {
    render(<AdminPage />);
    expect(screen.getByRole("heading", { name: "Sale biura" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rezerwacje biura" })).toBeInTheDocument();
    await screen.findByText("18 gru, 10:00–11:00");
  });

  it("adds the nearest booking as the last column, keeping the others", async () => {
    render(<AdminPage />);
    await screen.findByText("18 gru, 10:00–11:00");
    expect(within(roomsTable()).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
    const wisla = within(roomsTable()).getByRole("row", { name: /Wisła/ });
    const cells = within(wisla).getAllByRole("cell");
    expect(cells[cells.length - 1]).toHaveTextContent("18 gru, 10:00–11:00");
    const odra = within(roomsTable()).getByRole("row", { name: /Odra/ });
    expect(within(odra).getAllByRole("cell").at(-1)).toHaveTextContent("brak");
  });

  it("uses the time zone of the viewed office", async () => {
    render(<AdminPage />);
    await screen.findByText("18 gru, 10:00–11:00");
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(within(roomsTable()).getByRole("row", { name: /Tejo/ })).toHaveTextContent("18 gru, 10:00–11:00");
  });

  it("keeps the rest of the panel when offices fail to load", async () => {
    api.getOffices.mockRejectedValue(new Error("boom"));
    render(<AdminPage />);
    await waitFor(() => expect(within(roomsTable()).getByRole("row", { name: /Odra/ })).toBeInTheDocument());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(within(roomsTable()).getByRole("row", { name: /Wisła/ })).not.toHaveTextContent("gru");
  });
});
