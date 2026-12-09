package tut.kafka.springboot.booking.request.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tut.kafka.springboot.booking.commons.dto.TrainInfoResponseDTO;
import tut.kafka.springboot.booking.request.service.ReservationService;

import java.util.List;

@RestController
@RequestMapping("/train-info")
public class TrainInfoController {
    private final ReservationService reservationService;

    public TrainInfoController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @GetMapping("/{trainNo}")
    public List<TrainInfoResponseDTO> getTrainInfo(@PathVariable String trainNo) {
        return reservationService.getTrainInfo(trainNo);
    }
}
