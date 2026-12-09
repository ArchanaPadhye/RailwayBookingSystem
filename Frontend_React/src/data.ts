import type { Train } from "./types";

export const trains: Train[] = [
  {
    region: "North",
    zone: "Northern",
    trainNo: "12345",
    trainName: "Express Train",
    fromStation: "Station A",
    toStation: "Station B",
    departureTime: "08:15",
    arrivalTime: "14:30",
    demoFare: 480,
  },
  {
    region: "South",
    zone: "Southern",
    trainNo: "67890",
    trainName: "Local Train",
    fromStation: "Station C",
    toStation: "Station D",
    departureTime: "09:40",
    arrivalTime: "16:20",
    demoFare: 320,
  },
  {
    region: "East",
    zone: "Eastern",
    trainNo: "54321",
    trainName: "Superfast Train",
    fromStation: "Station E",
    toStation: "Station F",
    departureTime: "06:05",
    arrivalTime: "11:45",
    demoFare: 650,
  },
  {
    region: "West",
    zone: "Western",
    trainNo: "98765",
    trainName: "Passenger Train",
    fromStation: "Station G",
    toStation: "Station H",
    departureTime: "12:10",
    arrivalTime: "19:00",
    demoFare: 275,
  },
];

export function getTrain(trainNo: string | undefined): Train | undefined {
  return trains.find((train) => train.trainNo === trainNo);
}
