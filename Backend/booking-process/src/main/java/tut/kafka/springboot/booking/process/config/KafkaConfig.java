package tut.kafka.springboot.booking.process.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

import java.util.Map;

@Configuration
public class KafkaConfig {
    @Value("${kafka.topic.reservations.name}")
    private String reservationsTopicName;
    @Value("${kafka.topic.reservations.partitions}")
    private int reservationsTopicPartitions;

    // Explicit mapping dictionary
    private static final Map<String, Integer> REGION_PARTITION_MAP = Map.of(
            "north", 0,
            "south", 1,
            "east",  2,
            "west",  3
    );


    public static int getPartitionForRegion(String region) {
        // Resolve string region name to numerical partition index
        return REGION_PARTITION_MAP.get(region.toLowerCase());
    }

    @Bean
    public NewTopic reservationsTopic() {
        return TopicBuilder.name(reservationsTopicName)
                .partitions(reservationsTopicPartitions) // 0=north, 1=south, 2=east, 3=west
                .replicas(1)   // Adjust based on your broker cluster size
                .build();
    }
}
