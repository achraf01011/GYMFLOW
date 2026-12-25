package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.ScheduledSession;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SessionRepository extends JpaRepository<ScheduledSession, UUID> {

    List<ScheduledSession> findByStartsAtGreaterThanEqualAndStartsAtLessThanOrderByStartsAtAsc(
            Instant start, Instant end);

    List<ScheduledSession> findByStartsAtGreaterThanEqualAndStartsAtLessThanAndLocationIdOrderByStartsAtAsc(
            Instant start, Instant end, String locationId);

    boolean existsByCourseId(UUID courseId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select session from ScheduledSession session join fetch session.course where session.id = :id")
    Optional<ScheduledSession> findByIdForUpdate(@Param("id") UUID id);
}