package tut.kafka.springboot.booking.commons.dto;

import java.time.LocalDate;

public record TrainInfoResponseDTO(String trainNo, LocalDate dateOfTravel, int seatsAvailable) {
}
