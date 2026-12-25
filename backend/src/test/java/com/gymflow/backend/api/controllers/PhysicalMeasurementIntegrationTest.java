package com.gymflow.backend.api.controllers;

import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.MemberStatus;
import com.gymflow.backend.models.entities.PhysicalMeasurement;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PhysicalMeasurementRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PhysicalMeasurementIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private PhysicalMeasurementRepository physicalMeasurementRepository;

    private final List<User> users = new ArrayList<>();
    private final List<Member> members = new ArrayList<>();

    private User firstAdherent;
    private Member firstMember;
    private User secondAdherent;
    private Member secondMember;

    @BeforeEach
    void createLinkedAdherentAccounts() {
        firstAdherent = createAdherent();
        firstMember = createMember(firstAdherent);
        secondAdherent = createAdherent();
        secondMember = createMember(secondAdherent);
    }

    @AfterEach
    void removeTestRecords() {
        for (Member member : members) {
            physicalMeasurementRepository.deleteAll(
                    physicalMeasurementRepository.findByMemberIdOrderByMeasuredAtDesc(member.getId()));
        }
        memberRepository.deleteAll(members);
        userRepository.deleteAll(users);
        members.clear();
        users.clear();
    }

    @Test
    void adherentCanCreateMeasurementButCannotImpersonateAnotherAccount() throws Exception {
        String request = """
                {"idUtilisateur":%d,"poids":72.50,"tourTaille":81.25,"commentaire":"Progress check"}
                """.formatted(secondAdherent.getId());

        mockMvc.perform(post("/api/suivi")
                        .with(user(firstAdherent.getEmail()).roles("ADHERENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idUtilisateur").value(firstAdherent.getId()))
                .andExpect(jsonPath("$.poids").value(72.5))
                .andExpect(jsonPath("$.dateMesure").isNotEmpty());

        List<PhysicalMeasurement> saved = physicalMeasurementRepository
                .findByMemberIdOrderByMeasuredAtDesc(firstMember.getId());
        org.junit.jupiter.api.Assertions.assertEquals(1, saved.size());
        org.junit.jupiter.api.Assertions.assertEquals(firstMember.getId(), saved.get(0).getMember().getId());
        org.junit.jupiter.api.Assertions.assertTrue(physicalMeasurementRepository
                .findByMemberIdOrderByMeasuredAtDesc(secondMember.getId()).isEmpty());
    }

    @Test
    void adherentHistoryIgnoresRequestedOtherUserAndReturnsNewestFirst() throws Exception {
        saveMeasurement(firstMember, "70.00", "80.00", "2026-02-01T10:00:00Z");
        saveMeasurement(firstMember, "71.00", "79.00", "2026-02-02T10:00:00Z");
        saveMeasurement(secondMember, "55.00", "60.00", "2026-02-03T10:00:00Z");

        mockMvc.perform(get("/api/suivi")
                        .param("idUtilisateur", secondAdherent.getId().toString())
                        .with(user(firstAdherent.getEmail()).roles("ADHERENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].idUtilisateur").value(firstAdherent.getId()))
                .andExpect(jsonPath("$[0].poids").value(71.0))
                .andExpect(jsonPath("$[1].poids").value(70.0))
                .andExpect(jsonPath("$[2]").doesNotExist());
    }

    @Test
    void coachCanCreateAndReadMeasurementsForSelectedAdherent() throws Exception {
        String request = """
                {"idUtilisateur":%d,"poids":64.25,"tourTaille":75.50,"commentaire":"Coach check"}
                """.formatted(firstAdherent.getId());

        mockMvc.perform(post("/api/suivi")
                        .with(user("coach@example.test").roles("COACH"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idUtilisateur").value(firstAdherent.getId()));

        mockMvc.perform(get("/api/suivi")
                        .param("idUtilisateur", firstAdherent.getId().toString())
                        .with(user("coach@example.test").roles("COACH")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].poids").value(64.25));
    }

    @Test
    void invalidMeasurementAndUnauthorizedRolesAreRejected() throws Exception {
        mockMvc.perform(post("/api/suivi")
                        .with(user(firstAdherent.getEmail()).roles("ADHERENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"poids\":0,\"tourTaille\":80}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        mockMvc.perform(get("/api/suivi")
                        .with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/suivi"))
                .andExpect(status().isUnauthorized());
    }

    private User createAdherent() {
        User user = new User();
        user.setEmail("physical-" + UUID.randomUUID() + "@example.test");
        user.setPassword("test-password");
        user.setRole(Role.ADHERENT);
        User saved = userRepository.saveAndFlush(user);
        users.add(saved);
        return saved;
    }

    private Member createMember(User user) {
        Member member = new Member();
        member.setFirstName("Test");
        member.setLastName("Adherent");
        member.setEmail(user.getEmail());
        member.setPhone("0600000000");
        member.setLocationId("test-location");
        member.setStatus(MemberStatus.ACTIVE);
        member.setUser(user);
        Member saved = memberRepository.saveAndFlush(member);
        members.add(saved);
        return saved;
    }

    private void saveMeasurement(Member member, String weight, String waist, String measuredAt) {
        PhysicalMeasurement measurement = new PhysicalMeasurement();
        measurement.setMember(member);
        measurement.setWeight(new BigDecimal(weight));
        measurement.setWaistCircumference(new BigDecimal(waist));
        measurement.setMeasuredAt(Instant.parse(measuredAt));
        physicalMeasurementRepository.saveAndFlush(measurement);
    }
}