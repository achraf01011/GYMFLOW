package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.response.BookingResponse;
import com.gymflow.backend.api.dto.request.SessionWriteRequest;
import com.gymflow.backend.api.dto.response.SessionResponse;
import com.gymflow.backend.api.dto.response.SessionManagementOptionsResponse;
import com.gymflow.backend.models.services.BookingService;
import com.gymflow.backend.models.services.SessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/sessions")
public class SessionController {

    private final SessionService sessionService;
    private final BookingService bookingService;

    public SessionController(SessionService sessionService, BookingService bookingService) {
        this.sessionService = sessionService;
        this.bookingService = bookingService;
    }

    @GetMapping
    public ResponseEntity<List<SessionResponse>> getWeek(
            @RequestParam String weekOf,
            @RequestParam(required = false) String locationId,
            Authentication authentication) {
        return ResponseEntity.ok(sessionService.getWeek(
                weekOf, locationId, authentication.getName(), role(authentication)));
    }

    @GetMapping("/management-options")
    public ResponseEntity<SessionManagementOptionsResponse> getManagementOptions(Authentication authentication) {
        return ResponseEntity.ok(sessionService.getManagementOptions(
                role(authentication), authentication.getName()));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<SessionResponse> getSession(
            @PathVariable UUID sessionId,
            Authentication authentication) {
        return ResponseEntity.ok(sessionService.getSession(
                sessionId, authentication.getName(), hasRole(authentication, "ADHERENT")));
    }

    @PostMapping
    public ResponseEntity<SessionResponse> createSession(
            @Valid @RequestBody SessionWriteRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sessionService.createSession(
                request, role(authentication), authentication.getName()));
    }

    @PutMapping("/{sessionId}")
    public ResponseEntity<SessionResponse> updateSession(
            @PathVariable UUID sessionId,
            @Valid @RequestBody SessionWriteRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(sessionService.updateSession(
                sessionId, request, role(authentication), authentication.getName()));
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<SessionResponse> cancelSession(
            @PathVariable UUID sessionId,
            Authentication authentication) {
        return ResponseEntity.ok(sessionService.cancelSession(
                sessionId, role(authentication), authentication.getName()));
    }

    @PostMapping("/{sessionId}/bookings")
    public ResponseEntity<BookingResponse> createBooking(
            @PathVariable UUID sessionId,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(sessionId, authentication.getName()));
    }

    private static boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_" + role));
    }

    private static String role(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> authority.substring("ROLE_".length()))
                .findFirst()
                .orElse("");
    }
}
