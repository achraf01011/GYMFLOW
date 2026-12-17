
package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Plan;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record PlanResponse(
        UUID id,
        String name,
        int durationDays,
        BigDecimal price,
        String currency,
        List<String> features,
        boolean active
) {
    public static PlanResponse from(Plan plan) {
        return new PlanResponse(
                plan.getId(),
                plan.getName(),
                plan.getDurationDays(),
                plan.getPrice(),
                plan.getCurrency(),
                plan.getFeatures(),
                plan.isActive()
        );
    }
}
