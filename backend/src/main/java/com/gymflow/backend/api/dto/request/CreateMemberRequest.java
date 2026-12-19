package com.gymflow.backend.api.dto.request;

import com.gymflow.backend.models.entities.MemberStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record CreateMemberRequest(
        @NotBlank @Size(max = 80) String firstName,
        @NotBlank @Size(max = 80) String lastName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 40) String phone,
        @NotBlank @Size(max = 100) String locationId,
        @Past LocalDate birthDate,
        MemberStatus status
) {}
