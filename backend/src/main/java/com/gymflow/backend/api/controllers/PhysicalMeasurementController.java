package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.CreatePhysicalMeasurementRequest;
import com.gymflow.backend.api.dto.response.PhysicalMeasurementResponse;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.services.PhysicalMeasurementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/suivi")
public class PhysicalMeasurementController {

    private final PhysicalMeasurementService physicalMeasurementService;

    public PhysicalMeasurementController(PhysicalMeasurementService physicalMeasurementService) {
        this.physicalMeasurementService = physicalMeasurementService;
    }

    @PostMapping
    public ResponseEntity<PhysicalMeasurementResponse> create(
            @Valid @RequestBody CreatePhysicalMeasurementRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(physicalMeasurementService.create(
                request, role(authentication), authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<PhysicalMeasurementResponse>> getHistory(
            @RequestParam(required = false) Long idUtilisateur,
            Authentication authentication) {
        return ResponseEntity.ok(physicalMeasurementService.getHistory(
                role(authentication), authentication.getName(), idUtilisateur));
    }

    private static Role role(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> Role.valueOf(authority.substring("ROLE_".length())))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Authenticated role is missing."));
    }
}