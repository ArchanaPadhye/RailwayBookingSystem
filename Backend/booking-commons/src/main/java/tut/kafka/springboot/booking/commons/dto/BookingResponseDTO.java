package tut.kafka.springboot.booking.commons.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public record BookingResponseDTO(
        String pnr,
        LocalDate travelDate,
        String ticketStatus,
        String trainNo,
        LocalTime boardingTime,
        String fromStation,
        String toStation,
        int noOfSeats,
        BigDecimal ticketAmount,
        List<BookingDetailResponseDTO> bookingDetails,
        LocalDateTime bookingDate) {
}
