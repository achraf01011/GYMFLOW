package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.CreateCoachRequest;
import com.gymflow.backend.api.dto.request.UpdateCoachRequest;
import com.gymflow.backend.api.dto.response.CoachResponse;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CoachService {

    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;
    private final PasswordEncoder passwordEncoder;

    public CoachService(UserRepository userRepository,
                        SessionRepository sessionRepository,
                        PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<CoachResponse> getCoaches() {
        return userRepository.findByRole(Role.COACH).stream()
                .map(CoachResponse::from)
                .toList();
    }

    @Transactional
    public CoachResponse createCoach(CreateCoachRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_EXISTS", "Email already in use.");
        }
        User user = User.builder()
                .email(request.email().trim().toLowerCase())
                .password(passwordEncoder.encode(request.password()))
                .role(Role.COACH)
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .build();
        return CoachResponse.from(userRepository.save(user));
    }

    @Transactional
    public CoachResponse updateCoach(Long id, UpdateCoachRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "COACH_NOT_FOUND", "Coach not found."));
        if (user.getRole() != Role.COACH) {
            throw new ApiException(HttpStatus.NOT_FOUND, "COACH_NOT_FOUND", "Coach not found.");
        }
        if (!user.getEmail().equalsIgnoreCase(request.email()) &&
                userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_EXISTS", "Email already in use.");
        }
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        return CoachResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteCoach(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "COACH_NOT_FOUND", "Coach not found."));
        if (user.getRole() != Role.COACH) {
            throw new ApiException(HttpStatus.NOT_FOUND, "COACH_NOT_FOUND", "Coach not found.");
        }
        boolean hasSessions = sessionRepository.findAll().stream()
                .anyMatch(s -> s.getCoachEmail() != null &&
                        s.getCoachEmail().equalsIgnoreCase(user.getEmail()));
        if (hasSessions) {
            throw new ApiException(HttpStatus.CONFLICT, "COACH_HAS_SESSIONS",
                    "Cannot delete a coach with existing sessions.");
        }
        userRepository.delete(user);
    }
}