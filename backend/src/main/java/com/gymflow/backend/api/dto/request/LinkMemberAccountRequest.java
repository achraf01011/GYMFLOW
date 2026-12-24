package com.gymflow.backend.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LinkMemberAccountRequest(
        @NotBlank @Email @Size(max = 254) String email
) {
}
