package tut.kafka.springboot.booking.request.service;

public class TrainNotFoundException extends RuntimeException {
    public TrainNotFoundException(String trainNo) {
        super("Train not found: " + trainNo);
    }
}
