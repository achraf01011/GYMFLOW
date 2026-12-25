package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.AccessLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface AccessLogRepository extends JpaRepository<AccessLog, UUID> {
    List<AccessLog> findByOccurredAtBetweenOrderByOccurredAtDesc(Instant start, Instant end);
    List<AccessLog> findAllByOrderByOccurredAtDesc();
    List<AccessLog> findByMemberIdOrderByOccurredAtDesc(UUID memberId);
}