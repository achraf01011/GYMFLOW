package com.gymflow.backend.api.dto.response;

import java.math.BigDecimal;

public record DashboardStatsResponse(
        long totalMembers,
        long activeMembers,
        long activeSubscriptions,
        BigDecimal monthlyRevenue,
        String currency,
        long todayCheckIns,
        long upcomingSessions,
        long totalReservations
) {}