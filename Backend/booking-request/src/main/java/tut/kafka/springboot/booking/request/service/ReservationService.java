package tut.kafka.springboot.booking.request.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tut.kafka.springboot.booking.commons.dto.BookingDetailResponseDTO;
import tut.kafka.springboot.booking.commons.dto.BookingEvent;
import tut.kafka.springboot.booking.commons.dto.BookingRequestDTO;
import tut.kafka.springboot.booking.commons.dto.BookingResponseDTO;
import tut.kafka.springboot.booking.commons.dto.TrainInfoResponseDTO;
import tut.kafka.springboot.booking.commons.entity.Booking;
import tut.kafka.springboot.booking.commons.entity.BookingDetails;
import tut.kafka.springboot.booking.commons.entity.TrainInfo;
import tut.kafka.springboot.booking.commons.repository.BookingRepository;
import tut.kafka.springboot.booking.commons.repository.TrainInfoRepository;
import tut.kafka.springboot.booking.request.config.KafkaConfig;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;


@Service
public class ReservationService {
    private final KafkaTemplate<String, BookingEvent> kafkaTemplate;
    private final BookingRepository bookingRepository;
    private final TrainInfoRepository trainInfoRepository;

    private Logger logger = LoggerFactory.getLogger(ReservationService.class);

    @Value("${kafka.topic.reservations.name}")
    private String reservationsTopicName;

    public ReservationService(
            KafkaTemplate<String, BookingEvent> kafkaTemplate,
            BookingRepository bookingRepository,
            TrainInfoRepository trainInfoRepository) {
        this.kafkaTemplate = kafkaTemplate;
        this.bookingRepository = bookingRepository;
        this.trainInfoRepository = trainInfoRepository;
    }

    public BookingResponseDTO requestBooking(BookingRequestDTO request, String bookingIp) {
        String pnr = UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        List<BookingDetailResponseDTO> passengerDetails = request.bookingDetails().stream()
                .map(passenger -> new BookingDetailResponseDTO(
                        passenger.passengerName(), passenger.passengerAge(), passenger.passengerGender(), null))
                .toList();
        BookingResponseDTO accepted = new BookingResponseDTO(
                pnr,
                request.travelDate(),
                "PENDING",
                request.trainNo(),
                null,
                request.fromStation(),
                request.toStation(),
                request.noOfSeats(),
                BigDecimal.ZERO,
                passengerDetails,
                LocalDateTime.now());
        /*kafkaTemplate.send("booking-requests", pnr,
                new BookingEvent(BookingEvent.BOOKING_REQUESTED, pnr, request, bookingIp));*/
        logger.info("Publishing to booking service : pnr{}, region {}", pnr, request.region());
        // Publish passing: Topic, Key, Value
        kafkaTemplate.send(reservationsTopicName, request.region(), new BookingEvent(BookingEvent.BOOKING_REQUESTED, pnr, request, bookingIp));

        return accepted;
    }

    @Transactional(readOnly = true)
    public BookingResponseDTO getBooking(String pnr) {
        return bookingRepository.findByPnr(pnr)
                .map(this::toResponse)
                .orElseThrow(() -> new BookingNotFoundException(pnr));
    }

    public String getBookingStatus(String pnr) {
        return bookingRepository.findByPnr(pnr)
                .map(Booking::getTicketStatus)
                .orElseThrow(() -> new BookingNotFoundException(pnr));
    }

    public void cancelBooking(String pnr) {
        Booking booking = bookingRepository.findByPnr(pnr)
                .orElseThrow(() -> new BookingNotFoundException(pnr));
        if ("CANCELED".equals(booking.getTicketStatus())) {
            return;
        }
        kafkaTemplate.send("booking-requests", pnr,
                new BookingEvent(BookingEvent.BOOKING_CANCELLED, pnr, null, null));
    }

    public List<TrainInfoResponseDTO> getTrainInfo(String trainNo) {
        List<TrainInfoResponseDTO> result = trainInfoRepository.findAllByTrainNo(trainNo).stream()
                .map(this::toTrainInfoResponse)
                .toList();
        if (result.isEmpty()) {
            throw new TrainNotFoundException(trainNo);
        }
        return result;
    }

    private BookingResponseDTO toResponse(Booking booking) {
        List<BookingDetailResponseDTO> details =
                booking.getBookingDetails().stream()
                        .map(detail -> new BookingDetailResponseDTO(
                                detail.getPassengerName(),
                                detail.getPassengerAge(),
                                detail.getPassengerGender(),
                                detail.getSeatNo()))
                        .toList();
        return new BookingResponseDTO(
                booking.getPnr(),
                booking.getTravelDate(),
                booking.getTicketStatus(),
                booking.getTrainNo(),
                booking.getBoardingTime(),
                booking.getFromStation(),
                booking.getToStation(),
                booking.getNoOfSeats(),
                booking.getTicketAmount(),
                details,
                booking.getBookingDate());
    }

    private TrainInfoResponseDTO toTrainInfoResponse(TrainInfo trainInfo) {
        return new TrainInfoResponseDTO(
                trainInfo.getTrainNo(), trainInfo.getDateOfTravel(), trainInfo.getSeatsAvailable());
    }
}
