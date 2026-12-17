package com.gymflow.backend.api.dto.response;

import java.util.UUID;

public record MySubscriptionResponse(
        UUID memberId,
        SubscriptionResponse subscription,
        PlanResponse plan
) {
}
