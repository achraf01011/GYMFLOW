package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.CreateProgressRecordRequest;
import com.gymflow.backend.api.dto.response.ProgressRecordResponse;
import com.gymflow.backend.models.services.ProgressRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/progress")
public class ProgressController {

    private final ProgressRecordService progressRecordService;

    public ProgressController(ProgressRecordService progressRecordService) {
        this.progressRecordService = progressRecordService;
    }

    @GetMapping
    public ResponseEntity<List<ProgressRecordResponse>> getAll(
            @RequestParam(required = false) UUID memberId,
            Authentication authentication) {
        String role = extractRole(authentication);
        String email = authentication.getName();
        if (memberId != null) {
            return ResponseEntity.ok(progressRecordService.getByMemberId(memberId, role, email));
        }
        return ResponseEntity.ok(progressRecordService.getAll(role, email));
    }

    @GetMapping("/{memberId}")
    public ResponseEntity<List<ProgressRecordResponse>> getByMemberId(
            @PathVariable UUID memberId,
            Authentication authentication) {
        String role = extractRole(authentication);
        String email = authentication.getName();
        return ResponseEntity.ok(progressRecordService.getByMemberId(memberId, role, email));
    }

    @PostMapping
    public ResponseEntity<ProgressRecordResponse> create(
            @Valid @RequestBody CreateProgressRecordRequest request,
            Authentication authentication) {
        String role = extractRole(authentication);
        String email = authentication.getName();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(progressRecordService.create(request, role, email));
    }

    private static String extractRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring(5))
                .findFirst()
                .orElse("");
    }
}