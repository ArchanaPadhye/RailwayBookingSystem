package tut.kafka.springboot.booking.commons.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tut.kafka.springboot.booking.commons.entity.TrainInfo;

import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TrainInfoRepository extends JpaRepository<TrainInfo, Long> {
    List<TrainInfo> findAllByTrainNo(String trainNo);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from TrainInfo t where t.trainNo = :trainNo and t.dateOfTravel = :travelDate")
    Optional<TrainInfo> findForUpdate(
            @Param("trainNo") String trainNo, @Param("travelDate") LocalDate travelDate);
}
