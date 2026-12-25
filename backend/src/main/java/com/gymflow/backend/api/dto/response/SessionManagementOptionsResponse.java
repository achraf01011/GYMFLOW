package com.gymflow.backend.api.dto.response;

import java.util.List;
import java.util.UUID;

public record SessionManagementOptionsResponse(List<CoachOption> coaches, List<String> locationIds) {
    public record CoachOption(UUID id, String name, String email) {}
}
