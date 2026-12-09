package tut.kafka.springboot.booking.commons.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.AssertTrue;

import java.time.LocalDate;
import java.util.List;

public record BookingRequestDTO(
         String pnr,
        @NotNull String region,
        @NotBlank String trainNo,
        @NotNull LocalDate travelDate,
        @NotBlank String fromStation,
        @NotBlank String toStation,
        @Positive int noOfSeats,
        @NotEmpty List<@Valid BookingDetailsRequestDTO> bookingDetails) {

    @AssertTrue(message = "noOfSeats must match the number of booking details")
    public boolean hasMatchingPassengerCount() {
        return bookingDetails != null && noOfSeats == bookingDetails.size();
    }
}
