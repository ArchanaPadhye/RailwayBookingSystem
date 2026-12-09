package tut.kafka.springboot.booking.commons.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record BookingDetailsRequestDTO(
        @NotBlank String passengerName,
        @Min(0) @Max(120) int passengerAge,
        @NotBlank String passengerGender) {
}
