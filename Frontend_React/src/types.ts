export interface Train {
  region: string;
  zone: string;
  trainNo: string;
  trainName: string;
  fromStation: string;
  toStation: string;
  departureTime: string;
  arrivalTime: string;
  demoFare: number;
}

export interface Availability {
  trainNo: string;
  dateOfTravel: string;
  seatsAvailable: number;
}

export interface Passenger {
  passengerName: string;
  passengerGender: string;
  passengerAge: string;
}

export interface BookingDetail {
  passengerName: string;
  passengerAge: number;
  passengerGender: string;
  seatNo: string | null;
}

export interface BookingResponse {
  pnr: string;
  travelDate: string;
  ticketStatus: string;
  trainNo: string;
  boardingTime: string | null;
  fromStation: string;
  toStation: string;
  noOfSeats: number;
  ticketAmount: number;
  bookingDetails: BookingDetail[];
  bookingDate: string;
}
