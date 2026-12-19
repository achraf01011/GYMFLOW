package com.gymflow.backend.api.dto.request;

import com.gymflow.backend.models.entities.PaymentMethod;
import com.gymflow.backend.models.entities.PaymentStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;
import java.util.UUID;

public record CreatePaymentRequest(
        @NotNull UUID memberId,
        UUID subscriptionId,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @Pattern(regexp = "MAD") String currency,
        @NotNull PaymentMethod method,
        @NotNull PaymentStatus status,
        String reference
) {
    public CreatePaymentRequest {
        if (currency == null) {
            currency = "MAD";
        }
    }
}