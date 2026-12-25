package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.CreatePhysicalMeasurementRequest;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.PhysicalMeasurement;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PhysicalMeasurementRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PhysicalMeasurementServiceTest {

    private static final String ADHERENT_EMAIL = "adherent@example.test";

    @Mock
    private PhysicalMeasurementRepository physicalMeasurementRepository;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private UserRepository userRepository;

    private PhysicalMeasurementService physicalMeasurementService;
    private User adherent;
    private Member adherentMember;

    @BeforeEach
    void setUp() {
        physicalMeasurementService = new PhysicalMeasurementService(
                physicalMeasurementRepository, memberRepository, userRepository);
        adherent = user(11L, Role.ADHERENT);
        adherentMember = member(UUID.randomUUID(), adherent);
    }

    @Test
    void adherentMeasurementUsesAuthenticatedMemberRatherThanSubmittedTarget() {
        when(userRepository.findByEmailIgnoreCase(ADHERENT_EMAIL)).thenReturn(Optional.of(adherent));
        when(memberRepository.findByUserId(adherent.getId())).thenReturn(Optional.of(adherentMember));
        when(physicalMeasurementRepository.save(any(PhysicalMeasurement.class))).thenAnswer(invocation -> {
            PhysicalMeasurement measurement = invocation.getArgument(0);
            measurement.setId(UUID.randomUUID());
            measurement.setMeasuredAt(Instant.parse("2026-03-10T12:00:00Z"));
            return measurement;
        });

        var response = physicalMeasurementService.create(
                request(99L), Role.ADHERENT, ADHERENT_EMAIL);

        assertEquals(adherent.getId(), response.idUtilisateur());
        assertEquals(new BigDecimal("72.50"), response.poids());
        verify(memberRepository).findByUserId(adherent.getId());
        verify(memberRepository, never()).findByUserId(99L);
    }

    @Test
    void coachCanRecordForAnExistingAdherentAccount() {
        when(userRepository.findById(adherent.getId())).thenReturn(Optional.of(adherent));
        when(memberRepository.findByUserId(adherent.getId())).thenReturn(Optional.of(adherentMember));
        when(physicalMeasurementRepository.save(any(PhysicalMeasurement.class))).thenAnswer(invocation -> {
            PhysicalMeasurement measurement = invocation.getArgument(0);
            measurement.setId(UUID.randomUUID());
            measurement.setMeasuredAt(Instant.parse("2026-03-10T12:00:00Z"));
            return measurement;
        });

        var response = physicalMeasurementService.create(
                request(adherent.getId()), Role.COACH, "coach@example.test");

        assertEquals(adherent.getId(), response.idUtilisateur());
        verify(memberRepository).findByUserId(adherent.getId());
    }

    @Test
    void adherentHistoryRemainsScopedToAuthenticatedAccountWhenAnotherIdIsSupplied() {
        when(userRepository.findByEmailIgnoreCase(ADHERENT_EMAIL)).thenReturn(Optional.of(adherent));
        when(memberRepository.findByUserId(adherent.getId())).thenReturn(Optional.of(adherentMember));
        when(physicalMeasurementRepository.findByMemberIdOrderByMeasuredAtDesc(adherentMember.getId()))
                .thenReturn(java.util.List.of());

        physicalMeasurementService.getHistory(Role.ADHERENT, ADHERENT_EMAIL, 99L);

        verify(physicalMeasurementRepository).findByMemberIdOrderByMeasuredAtDesc(adherentMember.getId());
        verify(memberRepository, never()).findByUserId(99L);
    }

    @Test
    void coachMustProvideAnAdherentIdAndOtherRolesAreRejected() {
        ApiException missingId = assertThrows(ApiException.class,
                () -> physicalMeasurementService.getHistory(Role.COACH, "coach@example.test", null));
        assertEquals(HttpStatus.BAD_REQUEST, missingId.getStatus());

        ApiException forbidden = assertThrows(ApiException.class,
                () -> physicalMeasurementService.getHistory(Role.ADMIN, "admin@example.test", 11L));
        assertEquals(HttpStatus.FORBIDDEN, forbidden.getStatus());
    }

    private static CreatePhysicalMeasurementRequest request(Long idUtilisateur) {
        return new CreatePhysicalMeasurementRequest(
                idUtilisateur, new BigDecimal("72.50"), new BigDecimal("81.25"), "Progress check");
    }

    private static User user(Long id, Role role) {
        User user = new User();
        user.setId(id);
        user.setEmail(role == Role.ADHERENT ? ADHERENT_EMAIL : "coach@example.test");
        user.setRole(role);
        return user;
    }

    private static Member member(UUID id, User user) {
        Member member = new Member();
        member.setId(id);
        member.setUser(user);
        return member;
    }
}