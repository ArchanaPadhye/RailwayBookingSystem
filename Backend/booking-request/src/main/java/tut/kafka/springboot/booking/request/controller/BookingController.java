package tut.kafka.springboot.booking.request.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tut.kafka.springboot.booking.commons.dto.BookingRequestDTO;
import tut.kafka.springboot.booking.commons.dto.BookingResponseDTO;
import tut.kafka.springboot.booking.request.service.ReservationService;

@RestController
//@CrossOrigin(origins = "http://localhost:5173")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
@RequestMapping("/api")

public class BookingController {
    private final ReservationService reservationService;
    private final Logger logger = LoggerFactory.getLogger(BookingController.class);

    public BookingController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping("/booking")
    public ResponseEntity<BookingResponseDTO> book(
            @Valid @RequestBody BookingRequestDTO request, HttpServletRequest httpRequest) {
        logger.info("Received booking request " );
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(reservationService.requestBooking(request, httpRequest.getRemoteAddr()));
    }

    @GetMapping("/booking/{pnr}")
    public BookingResponseDTO getBooking(@PathVariable String pnr) {
        return reservationService.getBooking(pnr);
    }

    @GetMapping("/booking/status/{pnr}")
    public String getBookingStatus(@PathVariable String pnr) {
        return reservationService.getBookingStatus(pnr);
    }

    @PostMapping("/cancel/{pnr}")
    public ResponseEntity<Void> cancelBooking(@PathVariable String pnr) {
        reservationService.cancelBooking(pnr);
        return ResponseEntity.accepted().build();
    }
}
