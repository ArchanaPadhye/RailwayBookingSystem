package tut.kafka.springboot.booking.request.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tut.kafka.springboot.booking.request.service.BookingNotFoundException;
import tut.kafka.springboot.booking.request.service.TrainNotFoundException;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler({BookingNotFoundException.class, TrainNotFoundException.class})
    public ProblemDetail handleNotFound(RuntimeException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }
}
