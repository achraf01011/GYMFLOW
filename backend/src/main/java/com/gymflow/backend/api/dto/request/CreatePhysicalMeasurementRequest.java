package com.gymflow.backend.api.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreatePhysicalMeasurementRequest(
        Long idUtilisateur,
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal poids,
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal tourTaille,
        @Size(max = 1000) String commentaire
) {}