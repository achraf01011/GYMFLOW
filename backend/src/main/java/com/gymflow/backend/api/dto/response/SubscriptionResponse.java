
package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.entities.SubscriptionStatus;

import java.time.LocalDate;
import java.util.UUID;

public record SubscriptionResponse(
        UUID id,
        UUID memberId,
        UUID planId,
        LocalDate startDate,
        LocalDate endDate,
        SubscriptionStatus status
) {
    public static SubscriptionResponse from(Subscription subscription) {
        return new SubscriptionResponse(
                subscription.getId(),
                subscription.getMember().getId(),
                subscription.getPlan().getId(),
                subscription.getStartDate(),
                subscription.getEndDate(),
                subscription.getStatus()
        );
    }
}
