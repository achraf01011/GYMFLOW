package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.PhysicalMeasurement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PhysicalMeasurementRepository extends JpaRepository<PhysicalMeasurement, UUID> {

    List<PhysicalMeasurement> findByMemberIdOrderByMeasuredAtDesc(UUID memberId);
}