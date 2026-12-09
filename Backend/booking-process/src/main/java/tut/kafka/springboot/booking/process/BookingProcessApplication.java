package tut.kafka.springboot.booking.process;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "tut.kafka.springboot.booking")
@EntityScan("tut.kafka.springboot.booking.commons.entity")
@EnableJpaRepositories("tut.kafka.springboot.booking.commons.repository")
public class BookingProcessApplication {
    public static void main(String[] args) {
        SpringApplication.run(BookingProcessApplication.class, args);
    }
}
