package tut.kafka.springboot.booking.commons.dto;

public record BookingDetailResponseDTO(
        String passengerName,
        int passengerAge,
        String passengerGender,
        String seatNo) {
}
