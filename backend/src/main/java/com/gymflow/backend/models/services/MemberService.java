package com.gymflow.backend.models.services;

import com.gymflow.backend.api.dto.request.UpdateMemberRequest;
import com.gymflow.backend.api.dto.request.CreateMemberRequest;
import com.gymflow.backend.api.dto.response.MemberPageResponse;
import com.gymflow.backend.api.dto.response.MemberResponse;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.MemberStatus;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import com.gymflow.backend.api.dto.request.LinkMemberAccountRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class MemberService {

    private static final int MAX_PAGE_SIZE = 100;
    private final MemberRepository memberRepository;
    private final UserRepository userRepository;

    public MemberService(MemberRepository memberRepository, UserRepository userRepository) {
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public MemberResponse create(CreateMemberRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (memberRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        Member member = new Member();
        member.setFirstName(request.firstName().trim());
        member.setLastName(request.lastName().trim());
        member.setEmail(email);
        member.setPhone(request.phone().trim());
        member.setLocationId(request.locationId().trim());
        member.setBirthDate(request.birthDate());
        member.setStatus(request.status() == null ? MemberStatus.LEAD : request.status());

        try {
            return MemberResponse.from(memberRepository.saveAndFlush(member));
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered", exception);
        }
    }

    @Transactional
    public MemberResponse update(UUID id, UpdateMemberRequest request) {

        Member member = memberRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Member not found"
                        )
                );

        if (request.firstName() != null) {
            if (request.firstName().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "First name cannot be blank");
            }
            member.setFirstName(request.firstName().trim());
        }

        if (request.lastName() != null) {
            if (request.lastName().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Last name cannot be blank");
            }
            member.setLastName(request.lastName().trim());
        }

        if (request.email() != null) {
            String email = request.email().trim().toLowerCase(Locale.ROOT);

            if (email.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Email cannot be blank");
            }

            if (memberRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Email already registered");
            }

            member.setEmail(email);
        }

        if (request.phone() != null) {
            member.setPhone(request.phone().trim());
        }

        if (request.locationId() != null) {
            member.setLocationId(request.locationId().trim());
        }

        if (request.birthDate() != null) {
            member.setBirthDate(request.birthDate());
        }

        if (request.status() != null) {
            member.setStatus(request.status());
        }

        return MemberResponse.from(memberRepository.save(member));
    }

    @Transactional(readOnly = true)
    public MemberResponse get(UUID id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
        return MemberResponse.from(member);
    }

    @Transactional
    public MemberResponse linkAccount(UUID memberId, LinkMemberAccountRequest request) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adherent account not found"));
        if (user.getRole() != Role.ADHERENT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only an ADHERENT account can be linked");
        }
        if (member.getUser() != null && !member.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Member is already linked to another account");
        }
        Member existingMember = memberRepository.findByUserId(user.getId()).orElse(null);
        if (existingMember != null && !existingMember.getId().equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Adherent account is already linked to another member");
        }
        member.setUser(user);
        return MemberResponse.from(memberRepository.save(member));
    }

    @Transactional(readOnly = true)
    public MemberPageResponse list(int requestedPage, int requestedPageSize, String search, MemberStatus status) {
        int page = Math.max(1, requestedPage);
        int pageSize = Math.max(1, Math.min(requestedPageSize, MAX_PAGE_SIZE));
        Specification<Member> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("firstName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("lastName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("email")), pattern)));
            }
            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };

        Page<Member> result = memberRepository.findAll(
                specification,
                PageRequest.of(page - 1, pageSize,
                        Sort.by(Sort.Order.asc("lastName"), Sort.Order.asc("firstName"))));
        return new MemberPageResponse(
                result.getContent().stream().map(MemberResponse::from).toList(),
                page,
                pageSize,
                result.getTotalElements());
    }
}
