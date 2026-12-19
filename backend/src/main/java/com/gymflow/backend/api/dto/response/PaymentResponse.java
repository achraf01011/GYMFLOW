package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Payment;
import com.gymflow.backend.models.entities.PaymentMethod;
import com.gymflow.backend.models.entities.PaymentStatus;

import java.math.BigDecimal;
import java.util.UUID;

public record PaymentResponse(
        UUID id,
        UUID memberId,
        UUID subscriptionId,
        BigDecimal amount,
        String currency,
        PaymentMethod method,
        PaymentStatus status,
        String reference
) {
    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getMember().getId(),
                payment.getSubscription() == null ? null : payment.getSubscription().getId(),
                payment.getAmount(),
                payment.getCurrency(),
                payment.getMethod(),
                payment.getStatus(),
                payment.getReference()
        );
    }
}