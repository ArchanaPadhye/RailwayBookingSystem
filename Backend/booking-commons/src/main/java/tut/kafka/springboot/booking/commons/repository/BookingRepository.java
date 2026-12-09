package tut.kafka.springboot.booking.commons.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tut.kafka.springboot.booking.commons.entity.Booking;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByPnr(String pnr);

    List<Booking> findAllByTrainNoAndTravelDateAndTicketStatus(
            String trainNo, java.time.LocalDate travelDate, String ticketStatus);
}
