package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.MemberStatus;

import java.time.Instant;
import java.time.LocalDate;

public record MemberResponse(
        String id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String locationId,
        MemberStatus status,
        LocalDate birthDate,
        Instant createdAt,
        boolean accountLinked
) {
    public static MemberResponse from(Member member) {
        return new MemberResponse(
                member.getId().toString(),
                member.getFirstName(),
                member.getLastName(),
                member.getEmail(),
                member.getPhone(),
                member.getLocationId(),
                member.getStatus(),
                member.getBirthDate(),
                member.getCreatedAt(),
                member.getUser() != null);
    }
}
