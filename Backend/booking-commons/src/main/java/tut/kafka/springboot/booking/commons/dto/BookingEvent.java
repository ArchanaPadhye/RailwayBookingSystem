package tut.kafka.springboot.booking.commons.dto;

public record BookingEvent(String eventType, String pnr, BookingRequestDTO bookingRequest, String bookingIp) {
    public static final String BOOKING_REQUESTED = "BOOKING_REQUESTED";
    public static final String BOOKING_CANCELLED = "BOOKING_CANCELLED";
}
