package com.gymflow.backend.api.dto.response;

import java.util.List;

public record PaymentPageResponse(
        List<PaymentResponse> items,
        int page,
        int pageSize,
        long total
) {}