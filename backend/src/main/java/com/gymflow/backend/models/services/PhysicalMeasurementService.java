package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.CreatePhysicalMeasurementRequest;
import com.gymflow.backend.api.dto.response.PhysicalMeasurementResponse;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.PhysicalMeasurement;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PhysicalMeasurementRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PhysicalMeasurementService {

    private final PhysicalMeasurementRepository physicalMeasurementRepository;
    private final MemberRepository memberRepository;
    private final UserRepository userRepository;

    public PhysicalMeasurementService(
            PhysicalMeasurementRepository physicalMeasurementRepository,
            MemberRepository memberRepository,
            UserRepository userRepository) {
        this.physicalMeasurementRepository = physicalMeasurementRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public PhysicalMeasurementResponse create(
            CreatePhysicalMeasurementRequest request, Role role, String authenticatedEmail) {
        Member member = resolveMember(role, authenticatedEmail, request.idUtilisateur());

        PhysicalMeasurement measurement = new PhysicalMeasurement();
        measurement.setMember(member);
        measurement.setWeight(request.poids());
        measurement.setWaistCircumference(request.tourTaille());
        measurement.setComment(request.commentaire());

        return PhysicalMeasurementResponse.from(physicalMeasurementRepository.save(measurement));
    }

    @Transactional(readOnly = true)
    public List<PhysicalMeasurementResponse> getHistory(
            Role role, String authenticatedEmail, Long idUtilisateur) {
        Member member = resolveMember(role, authenticatedEmail, idUtilisateur);
        return physicalMeasurementRepository.findByMemberIdOrderByMeasuredAtDesc(member.getId())
                .stream()
                .map(PhysicalMeasurementResponse::from)
                .toList();
    }

    private Member resolveMember(Role role, String authenticatedEmail, Long idUtilisateur) {
        if (role == Role.ADHERENT) {
            User user = userRepository.findByEmailIgnoreCase(authenticatedEmail)
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authenticated account not found."));
            return memberRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.NOT_FOUND,
                            "MEMBER_PROFILE_NOT_FOUND",
                            "Your account is not linked to a member profile."));
        }

        if (role != Role.COACH) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "This role cannot access physical tracking.");
        }
        if (idUtilisateur == null) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST, "USER_ID_REQUIRED", "idUtilisateur is required for a coach.");
        }

        User user = userRepository.findById(idUtilisateur)
                .filter(account -> account.getRole() == Role.ADHERENT)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "ADHERENT_NOT_FOUND", "Adherent account not found."));
        return memberRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "MEMBER_PROFILE_NOT_FOUND", "Adherent member profile not found."));
    }
}