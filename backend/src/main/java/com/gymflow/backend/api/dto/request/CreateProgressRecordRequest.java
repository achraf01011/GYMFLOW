package com.gymflow.backend.api.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.Instant;
import java.util.UUID;

public record CreateProgressRecordRequest(
        @NotNull UUID memberId,
        Instant measurementDate,
        @Positive Double weight,
        @Positive Double height,
        Double bodyFatPercentage,
        String notes
) {}