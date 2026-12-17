
package com.gymflow.backend.models.services;

import com.gymflow.backend.api.dto.request.CreateSubscriptionRequest;
import com.gymflow.backend.api.dto.response.SubscriptionResponse;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.Plan;
import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PlanRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final MemberRepository memberRepository;
    private final PlanRepository planRepository;

    public SubscriptionService(
            SubscriptionRepository subscriptionRepository,
            MemberRepository memberRepository,
            PlanRepository planRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.memberRepository = memberRepository;
        this.planRepository = planRepository;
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
