package com.gymflow.backend.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.UUID;

public record CreateAccessLogRequest(
        @NotNull UUID memberId,
        Instant occurredAt,
        @NotBlank String eventType,
        @NotBlank String status,
        String reason
) {}