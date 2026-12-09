package tut.kafka.springboot.booking.request.service;

public class BookingNotFoundException extends RuntimeException {
    public BookingNotFoundException(String pnr) {
        super("Booking not found for PNR " + pnr);
    }
}
