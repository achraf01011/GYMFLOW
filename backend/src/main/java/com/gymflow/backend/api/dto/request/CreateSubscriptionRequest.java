
package com.gymflow.backend.api.dto.request;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record CreateSubscriptionRequest(
        @NotNull UUID planId,
        @NotNull LocalDate startDate
) {
}
