import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { BookingError, confirmHold, seatMap, type HoldResult, type SeatMap } from "../src/api/seat-holds-api";
import LiveSeatSelection from "../src/features/booking/live-seat-selection";

vi.mock("../src/api/seat-holds-api", async (importOriginal) => ({
  ...await importOriginal<typeof import("../src/api/seat-holds-api")>(),
  seatMap: vi.fn(),
  confirmHold: vi.fn(),
}));
vi.mock("../src/site-header", () => ({ default: () => null }));

const map: SeatMap = {
  customerId: "customer-1",
  screening: {
    id: "showtime-1",
    movieId: "movie-1",
    movieTitle: "Test film",
    locationId: "location-1",
    locationName: "Test location",
    cinemaId: "cinema-1",
    cinemaName: "Test cinema",
    hallId: "hall-1",
    hallName: "Test hall",
    startsAt: "2030-01-01T12:00:00Z",
    endsAt: "2030-01-01T14:00:00Z",
    basePrice: "100000",
    currency: "VND",
    availability: { total: 3, available: 3, held: 0, booked: 0, status: "AVAILABLE" },
  },
  seats: [1, 2, 3].map(column => ({
    id: `seat-${column}`, code: `A${column}`, row: "A", column, state: "AVAILABLE",
  })),
  holds: [],
  maxSeats: 2,
  serverTime: "2030-01-01T11:00:00Z",
};

const holdButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "Hold seats and continue to payment" });
const seatButton = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });

beforeEach(() => {
  vi.mocked(seatMap).mockResolvedValue(map);
});

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.resetAllMocks();
});

async function openSelection() {
  const user = userEvent.setup();
  render(<MemoryRouter><LiveSeatSelection id={map.screening.id} /></MemoryRouter>);
  await screen.findByRole("heading", { name: map.screening.movieTitle });
  return user;
}

test("allows deselection at the limit and blocks additional seats until one is deselected", async () => {
  const user = await openSelection();
  expect(holdButton().disabled).toBe(true);

  await user.click(seatButton("A1 available"));
  await user.click(seatButton("A2 available"));
  expect(seatButton("A3 available").disabled).toBe(true);
  expect(seatButton("A1 selected").disabled).toBe(false);

  await user.click(seatButton("A1 selected"));
  expect(seatButton("A3 available").disabled).toBe(false);
  await user.click(seatButton("A3 available"));
  expect(screen.getByText("2/2 seats selected.")).toBeTruthy();
  expect(holdButton().disabled).toBe(false);
});

test("refreshes the seat map after a conflict and allows a new selection", async () => {
  vi.mocked(seatMap).mockResolvedValueOnce(map).mockResolvedValueOnce({
    ...map,
    seats: map.seats.map(seat => seat.id === "seat-1" ? { ...seat, state: "HELD" } : seat),
  });
  vi.mocked(confirmHold).mockRejectedValueOnce(new BookingError(409, "Seat is no longer available."));
  const user = await openSelection();

  await user.click(seatButton("A1 available"));
  await user.click(holdButton());

  expect((await screen.findByRole("alert")).textContent).toContain("Seat is no longer available.");
  expect(seatButton("A1 held").disabled).toBe(true);
  expect(holdButton().disabled).toBe(true);
  await user.click(seatButton("A2 available"));
  expect(holdButton().disabled).toBe(false);
});

test("locks the selection during confirmation and retries the original operation after connection loss", async () => {
  let rejectFirst!: (error: Error) => void;
  const first = new Promise<HoldResult>((_, reject) => { rejectFirst = reject; });
  vi.mocked(confirmHold).mockReturnValueOnce(first).mockRejectedValueOnce(new TypeError("Connection lost again"));
  const user = await openSelection();

  await user.click(seatButton("A1 available"));
  await user.click(holdButton());
  expect(seatButton("Holding seats…").disabled).toBe(true);
  expect(seatButton("A2 available").disabled).toBe(true);
  const original = vi.mocked(confirmHold).mock.calls[0];

  rejectFirst(new TypeError("Connection lost"));
  expect((await screen.findByRole("alert")).textContent).toContain("Connection lost");
  await user.click(seatButton("Retry and continue to payment"));
  expect(confirmHold).toHaveBeenCalledTimes(2);
  expect(confirmHold).toHaveBeenLastCalledWith(...original);
  const retryButton = await screen.findByRole<HTMLButtonElement>("button", { name: "Retry and continue to payment" });
  expect(retryButton.disabled).toBe(false);
});
