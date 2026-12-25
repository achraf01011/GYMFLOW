package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.ProgressRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProgressRecordRepository extends JpaRepository<ProgressRecord, UUID> {
    List<ProgressRecord> findByMemberIdOrderByMeasurementDateDesc(UUID memberId);
    List<ProgressRecord> findAllByOrderByMeasurementDateDesc();
}