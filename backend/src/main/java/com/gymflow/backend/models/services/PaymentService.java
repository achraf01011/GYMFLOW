package com.gymflow.backend.models.services;

import com.gymflow.backend.api.dto.request.CreatePaymentRequest;
import com.gymflow.backend.api.dto.response.PaymentPageResponse;
import com.gymflow.backend.api.dto.response.PaymentResponse;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.Payment;
import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PaymentRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PaymentService {

    private static final int MAX_PAGE_SIZE = 100;

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;
    private final SubscriptionRepository subscriptionRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            MemberRepository memberRepository,
            SubscriptionRepository subscriptionRepository) {
        this.paymentRepository = paymentRepository;
        this.memberRepository = memberRepository;
        this.subscriptionRepository = subscriptionRepository;
    }

    @Transactional
    public PaymentResponse createPayment(CreatePaymentRequest request) {
        Member member = memberRepository.findById(request.memberId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Member not found"));

        Subscription subscription = null;
        if (request.subscriptionId() != null) {
            subscription = subscriptionRepository.findById(request.subscriptionId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Subscription not found"));

            if (!subscription.getMember().getId().equals(member.getId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Subscription does not belong to the specified member");
            }
        }

        Payment payment = new Payment();
        payment.setMember(member);
        payment.setSubscription(subscription);
        payment.setAmount(request.amount());
        payment.setCurrency(request.currency());
        payment.setMethod(request.method());
        payment.setStatus(request.status());
        payment.setReference(request.reference());

        return PaymentResponse.from(paymentRepository.save(payment));
    }

    @Transactional(readOnly = true)
    public PaymentPageResponse getPayments(int page, int pageSize) {
        if (page < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be at least 1");
        }
        if (pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Page size must be between 1 and 100");
        }

        Page<Payment> result = paymentRepository.findAll(PageRequest.of(page - 1, pageSize));
        return new PaymentPageResponse(
                result.getContent().stream().map(PaymentResponse::from).toList(),
                page,
                pageSize,
                result.getTotalElements());
    }
}