
package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.RegisterRequest;
import com.gymflow.backend.api.dto.request.LoginRequest;
import com.gymflow.backend.api.dto.response.AuthResponse;
import com.gymflow.backend.api.dto.response.UserResponse;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.services.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import java.security.Principal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        User user = authService.register(
                request.email(),
                request.password()
        );

        String token = authService.generateToken(user);

        AuthResponse response = new AuthResponse(
                token, user.getId(), user.getEmail(), user.getRole());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        User user = authService.login(
                request.email(),
                request.password()
        );

        String token = authService.generateToken(user);

        AuthResponse response = new AuthResponse(
                token, user.getId(), user.getEmail(), user.getRole());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(Principal principal) {
        User user = authService.findByEmail(principal.getName());
        return ResponseEntity.ok(new UserResponse(
                user.getId(), user.getEmail(), user.getRole()));
    }
}
