package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.ProgressRecord;

import java.time.Instant;
import java.util.UUID;

public record ProgressRecordResponse(
        UUID id,
        UUID memberId,
        Instant measurementDate,
        Double weight,
        Double height,
        Double bodyFatPercentage,
        Double waistCircumference,
        String notes,
        Instant createdAt
) {
    public static ProgressRecordResponse from(ProgressRecord record) {
        return new ProgressRecordResponse(
                record.getId(),
                record.getMemberId(),
                record.getMeasurementDate(),
                record.getWeight(),
                record.getHeight(),
                record.getBodyFatPercentage(),
                record.getWaistCircumference(),
                record.getNotes(),
                record.getCreatedAt()
        );
    }
}