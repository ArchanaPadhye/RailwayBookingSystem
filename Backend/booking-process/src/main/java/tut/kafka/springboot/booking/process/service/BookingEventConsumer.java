package tut.kafka.springboot.booking.process.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tut.kafka.springboot.booking.commons.dto.BookingEvent;
import tut.kafka.springboot.booking.commons.dto.BookingRequestDTO;
import tut.kafka.springboot.booking.commons.entity.Booking;
import tut.kafka.springboot.booking.commons.entity.BookingDetails;
import tut.kafka.springboot.booking.commons.entity.TrainInfo;
import tut.kafka.springboot.booking.commons.repository.BookingRepository;
import tut.kafka.springboot.booking.commons.repository.TrainInfoRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingEventConsumer {
    private final BookingRepository bookingRepository;
    private final TrainInfoRepository trainInfoRepository;

    private static Logger log = LoggerFactory.getLogger(BookingEventConsumer.class);

    public BookingEventConsumer(
            BookingRepository bookingRepository, TrainInfoRepository trainInfoRepository) {
        this.bookingRepository = bookingRepository;
        this.trainInfoRepository = trainInfoRepository;
    }

    @KafkaListener(topics = "booking-requests", groupId = "booking-process" , concurrency = "4")
    @Transactional
    public void process(BookingEvent event,  @Header(KafkaHeaders.RECEIVED_KEY) String region,
                        @Header(KafkaHeaders.RECEIVED_PARTITION) int partition)  {
        log.info(String.format("📥 [CONSUMER] Worker on Partition %d processing PNR %s currently in Region: %s",
                partition,
                event.bookingRequest().pnr(),
                region));

        /*switch (event.eventType()) {
            case BookingEvent.BOOKING_REQUESTED -> processBooking(event);
            case BookingEvent.BOOKING_CANCELLED -> processCancellation(event.pnr());
            default -> throw new IllegalArgumentException("Unsupported booking event: " + event.eventType());
        }*/
    }

    private void processBooking(BookingEvent event) {
        if (bookingRepository.findByPnr(event.pnr()).isPresent()) {
            return;
        }

        BookingRequestDTO request = event.bookingRequest();
        Booking booking = new Booking();
        booking.setPnr(event.pnr());
        booking.setTravelDate(request.travelDate());
        booking.setTrainNo(request.trainNo());
        booking.setFromStation(request.fromStation());
        booking.setToStation(request.toStation());
        booking.setNoOfSeats(request.noOfSeats());
        booking.setTicketAmount(BigDecimal.ZERO);
        booking.setBookingDate(LocalDateTime.now());
        booking.setBookingIp(event.bookingIp());

        TrainInfo trainInfo = trainInfoRepository.findForUpdate(request.trainNo(), request.travelDate())
                .orElse(null);
        List<Booking> activeBookings = bookingRepository.findAllByTrainNoAndTravelDateAndTicketStatus(
                request.trainNo(), request.travelDate(), "CONFIRMED");
        int existingSeatCount = activeBookings.stream()
                .mapToInt(activeBooking -> activeBooking.getBookingDetails().size())
                .sum();

        if (trainInfo != null && trainInfo.getSeatsAvailable() >= request.noOfSeats()) {
            booking.setTicketStatus("CONFIRMED");
            trainInfo.setSeatsAvailable(trainInfo.getSeatsAvailable() - request.noOfSeats());
            int nextSeat = existingSeatCount + 1;
            for (var passenger : request.bookingDetails()) {
                BookingDetails detail = new BookingDetails();
                detail.setPassengerName(passenger.passengerName());
                detail.setPassengerAge(passenger.passengerAge());
                detail.setPassengerGender(passenger.passengerGender());
                detail.setSeatNo(Integer.toString(nextSeat++));
                booking.addBookingDetail(detail);
            }
        } else {
            booking.setTicketStatus("PENDING");
            for (var passenger : request.bookingDetails()) {
                BookingDetails detail = new BookingDetails();
                detail.setPassengerName(passenger.passengerName());
                detail.setPassengerAge(passenger.passengerAge());
                detail.setPassengerGender(passenger.passengerGender());
                booking.addBookingDetail(detail);
            }
        }
        bookingRepository.save(booking);
    }

    private void processCancellation(String pnr) {
        bookingRepository.findByPnr(pnr).ifPresent(booking -> {
            if ("CANCELED".equals(booking.getTicketStatus())) {
                return;
            }
            if ("CONFIRMED".equals(booking.getTicketStatus())) {
                trainInfoRepository.findForUpdate(booking.getTrainNo(), booking.getTravelDate())
                        .ifPresent(train -> train.setSeatsAvailable(
                                train.getSeatsAvailable() + booking.getNoOfSeats()));
            }
            booking.setTicketStatus("CANCELED");
            bookingRepository.save(booking);
        });
    }
}
