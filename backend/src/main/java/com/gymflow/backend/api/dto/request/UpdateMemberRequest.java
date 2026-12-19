
package com.gymflow.backend.api.dto.request;

import com.gymflow.backend.models.entities.MemberStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateMemberRequest(

        @Size(max = 80)
        String firstName,

        @Size(max = 80)
        String lastName,

        @Email
        @Size(max = 254)
        String email,

        @Size(max = 40)
        String phone,

        @Size(max = 100)
        String locationId,

        LocalDate birthDate,

        MemberStatus status

) {}