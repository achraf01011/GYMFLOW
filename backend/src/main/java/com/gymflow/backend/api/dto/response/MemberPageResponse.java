package com.gymflow.backend.api.dto.response;

import java.util.List;

public record MemberPageResponse(
        List<MemberResponse> items,
        int page,
        int pageSize,
        long total
) {}
