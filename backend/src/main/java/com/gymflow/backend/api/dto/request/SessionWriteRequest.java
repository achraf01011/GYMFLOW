package com.gymflow.backend.api.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record SessionWriteRequest(
        @NotNull UUID classId,
        @NotNull UUID coachId,
        @Size(max = 254) String coachEmail,
        @NotBlank @Size(max = 160) String coachName,
        @NotBlank @Size(max = 100) String locationId,
        @Size(max = 100) String room,
        @NotNull Instant startsAt,
        @NotNull Instant endsAt,
        @Min(1) int capacity
) {}
