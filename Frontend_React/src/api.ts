import type { Availability, BookingResponse, Passenger } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export function getAvailability(trainNo: string): Promise<Availability[]> {
  return request<Availability[]>(`/train-info/${encodeURIComponent(trainNo)}`);
}

export function submitBooking(payload: {
  region: string;
  trainNo: string;
  travelDate: string;
  fromStation: string;
  toStation: string;
  noOfSeats: number;
  bookingDetails: Array<{
    passengerName: string;
    passengerAge: number;
    passengerGender: string;
  }>;
}): Promise<BookingResponse> {
  return request<BookingResponse>("/booking", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getBooking(pnr: string): Promise<BookingResponse> {
  return request<BookingResponse>(`/booking/${encodeURIComponent(pnr)}`);
}

export function isPassengerComplete(passenger: Passenger): boolean {
  return (
    passenger.passengerName.trim().length > 0 &&
    passenger.passengerGender.length > 0 &&
    passenger.passengerAge !== "" &&
    Number.isInteger(Number(passenger.passengerAge)) &&
    Number(passenger.passengerAge) >= 0 &&
    Number(passenger.passengerAge) <= 120
  );
}
