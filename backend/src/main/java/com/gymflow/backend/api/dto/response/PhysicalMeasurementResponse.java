package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.PhysicalMeasurement;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PhysicalMeasurementResponse(
        UUID id,
        Long idUtilisateur,
        BigDecimal poids,
        BigDecimal tourTaille,
        String commentaire,
        Instant dateMesure
) {
    public static PhysicalMeasurementResponse from(PhysicalMeasurement measurement) {
        return new PhysicalMeasurementResponse(
                measurement.getId(),
                measurement.getMember().getUser().getId(),
                measurement.getWeight(),
                measurement.getWaistCircumference(),
                measurement.getComment(),
                measurement.getMeasuredAt());
    }
}