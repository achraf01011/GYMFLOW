package com.gymflow.backend.models.services;

import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Component
public class BootstrapAccountsRunner implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(BootstrapAccountsRunner.class);
    private static final int MIN_PASSWORD_LENGTH = 12;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String coachEmail;
    private final String coachPassword;

    public BootstrapAccountsRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${gymflow.bootstrap.admin.email}") String adminEmail,
            @Value("${gymflow.bootstrap.admin.password}") String adminPassword,
            @Value("${gymflow.bootstrap.coach.email}") String coachEmail,
            @Value("${gymflow.bootstrap.coach.password}") String coachPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.coachEmail = coachEmail;
        this.coachPassword = coachPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        boolean adminPasswordSet = !adminPassword.isBlank();
        boolean coachPasswordSet = !coachPassword.isBlank();

        if (!adminPasswordSet && !coachPasswordSet) {
            logger.info("Bootstrap accounts are disabled; no bootstrap passwords were configured.");
            return;
        }

        if (!adminPasswordSet || !coachPasswordSet) {
            throw new IllegalStateException(
                    "Configure both GYMFLOW_BOOTSTRAP_ADMIN_PASSWORD and " +
                            "GYMFLOW_BOOTSTRAP_COACH_PASSWORD, or leave both unset.");
        }

        String normalizedAdminEmail = normalizeEmail(adminEmail, "ADMIN");
        String normalizedCoachEmail = normalizeEmail(coachEmail, "COACH");
        if (normalizedAdminEmail.equals(normalizedCoachEmail)) {
            throw new IllegalStateException("Bootstrap ADMIN and COACH emails must be different.");
        }
        validatePasswordLength(adminPassword, "ADMIN");
        validatePasswordLength(coachPassword, "COACH");

        createAccountIfAbsent(normalizedAdminEmail, adminPassword, Role.ADMIN);
        createAccountIfAbsent(normalizedCoachEmail, coachPassword, Role.COACH);
    }

    private void createAccountIfAbsent(String email, String password, Role role) {
        var existing = userRepository.findByEmailIgnoreCase(email);
        if (existing.isPresent()) {
            if (existing.get().getRole() != role) {
                throw new IllegalStateException(
                        "Bootstrap email " + email + " already belongs to a different role; " +
                                "the existing account was left unchanged.");
            }
            logger.info("Bootstrap {} account {} already exists; leaving it unchanged.", role, email);
            return;
        }

        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode(password))
                .role(role)
                .firstName(role == Role.COACH ? "Coach" : "Admin")
                .lastName(role == Role.COACH ? "GymFlow" : "GymFlow")
                .build();
        userRepository.save(user);
        logger.info("Created bootstrap {} account {} with a BCrypt password hash.", role, email);
    }

    private static String normalizeEmail(String email, String role) {
        if (email == null || email.isBlank() || !email.contains("@")) {
            throw new IllegalStateException("A valid GYMFLOW_BOOTSTRAP_" + role + "_EMAIL is required.");
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static void validatePasswordLength(String password, String role) {
        if (password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalStateException(
                    "GYMFLOW_BOOTSTRAP_" + role + "_PASSWORD must contain at least " +
                            MIN_PASSWORD_LENGTH + " characters.");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                    "GYMFLOW_BOOTSTRAP_" + role + "_PASSWORD must be no more than 72 UTF-8 bytes for BCrypt.");
        }
    }
}
