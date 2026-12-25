package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.CreateCoachRequest;
import com.gymflow.backend.api.dto.request.UpdateCoachRequest;
import com.gymflow.backend.api.dto.response.CoachResponse;
import com.gymflow.backend.models.services.CoachService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/coaches")
public class CoachController {

    private final CoachService coachService;

    public CoachController(CoachService coachService) {
        this.coachService = coachService;
    }

    @GetMapping
    public ResponseEntity<List<CoachResponse>> getCoaches() {
        return ResponseEntity.ok(coachService.getCoaches());
    }

    @PostMapping
    public ResponseEntity<CoachResponse> createCoach(@Valid @RequestBody CreateCoachRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(coachService.createCoach(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CoachResponse> updateCoach(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCoachRequest request) {
        return ResponseEntity.ok(coachService.updateCoach(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCoach(@PathVariable Long id) {
        coachService.deleteCoach(id);
        return ResponseEntity.noContent().build();
    }
}