
package com.gymflow.backend.models.services;

import com.gymflow.backend.api.dto.request.CreateSubscriptionRequest;
import com.gymflow.backend.api.dto.response.SubscriptionResponse;
import com.gymflow.backend.api.dto.response.MySubscriptionResponse;
import com.gymflow.backend.api.dto.response.PlanResponse;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.Plan;
import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PlanRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.Comparator;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final MemberRepository memberRepository;
    private final PlanRepository planRepository;
    private final UserRepository userRepository;

    public SubscriptionService(
            SubscriptionRepository subscriptionRepository,
            MemberRepository memberRepository,
            PlanRepository planRepository,
            UserRepository userRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.memberRepository = memberRepository;
        this.planRepository = planRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SubscriptionResponse> getMemberSubscriptions(UUID memberId) {
        if (!memberRepository.existsById(memberId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found");
        }

        return subscriptionRepository.findByMemberId(memberId)
                .stream()
                .map(SubscriptionResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public MySubscriptionResponse getCurrentForAdherent(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated account not found"));
        Member member = memberRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Your account is not linked to a member profile"));

        LocalDate today = LocalDate.now();
        List<Subscription> subscriptions = subscriptionRepository.findByMemberIdOrderByStartDateDesc(member.getId());
        Subscription current = subscriptions.stream()
                .filter(subscription -> subscription.getStatus() == SubscriptionStatus.ACTIVE &&
                        !subscription.getEndDate().isBefore(today))
                .findFirst()
                .orElseGet(() -> subscriptions.stream()
                        .filter(subscription -> subscription.getStatus() == SubscriptionStatus.PENDING &&
                                !subscription.getStartDate().isBefore(today))
                        .min(Comparator.comparing(Subscription::getStartDate))
                        .orElse(null));

        if (current == null) {
            return new MySubscriptionResponse(member.getId(), null, null);
        }
        return new MySubscriptionResponse(
                member.getId(),
                SubscriptionResponse.from(current),
                PlanResponse.from(current.getPlan()));
    }

    @Transactional
    public SubscriptionResponse create(
            UUID memberId,
            CreateSubscriptionRequest request) {

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Member not found"));

        Plan plan = planRepository.findById(request.planId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Plan not found"));

        if (!plan.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This plan is inactive");
        }

        LocalDate endDate = request.startDate().plusDays(plan.getDurationDays());

        Subscription subscription = new Subscription();
        subscription.setMember(member);
        subscription.setPlan(plan);
        subscription.setStartDate(request.startDate());
        subscription.setEndDate(endDate);
        subscription.setStatus(
                request.startDate().isAfter(LocalDate.now())
                        ? SubscriptionStatus.PENDING
                        : SubscriptionStatus.ACTIVE
        );

        return SubscriptionResponse.from(
                subscriptionRepository.save(subscription));
    }
}
