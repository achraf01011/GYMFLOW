package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.response.BookingResponse;
import com.gymflow.backend.api.dto.response.SessionResponse;
import com.gymflow.backend.models.services.BookingService;
import com.gymflow.backend.models.services.SessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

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
                weekOf, locationId, authentication.getName(), hasRole(authentication, "ADHERENT")));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<SessionResponse> getSession(
            @PathVariable UUID sessionId,
            Authentication authentication) {
        return ResponseEntity.ok(sessionService.getSession(
                sessionId, authentication.getName(), hasRole(authentication, "ADHERENT")));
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
}