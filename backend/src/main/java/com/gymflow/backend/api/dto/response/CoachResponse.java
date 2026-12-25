package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.User;

import java.util.UUID;

public record CoachResponse(
        Long id,
        String email,
        String firstName,
        String lastName
) {
    public static CoachResponse from(User user) {
        return new CoachResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName()
        );
    }
}