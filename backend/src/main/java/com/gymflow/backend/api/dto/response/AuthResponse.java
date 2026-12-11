
package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Role;

public record AuthResponse(
        String token,
        Long id,
        String email,
        Role role
) {}
