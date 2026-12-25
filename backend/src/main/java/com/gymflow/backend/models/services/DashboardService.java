package com.gymflow.backend.models.services;

import com.gymflow.backend.api.dto.response.DashboardStatsResponse;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.MemberStatus;
import com.gymflow.backend.models.entities.Payment;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PaymentRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class DashboardService {

    private final MemberRepository memberRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final SessionRepository sessionRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public DashboardService(
            MemberRepository memberRepository,
            SubscriptionRepository subscriptionRepository,
            SessionRepository sessionRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository) {
        this.memberRepository = memberRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.sessionRepository = sessionRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        long totalMembers = memberRepository.count();
        long activeMembers = memberRepository.findAll().stream()
                .filter(m -> m.getStatus() == MemberStatus.ACTIVE)
                .count();

        LocalDate today = LocalDate.now();
        long activeSubscriptions = subscriptionRepository.findAll().stream()
                .filter(s -> s.getStatus() == SubscriptionStatus.ACTIVE
                        && !s.getEndDate().isBefore(today))
                .count();

        Instant now = Instant.now();
        long upcomingSessions = sessionRepository.findAll().stream()
                .filter(s -> s.getStatus() == SessionStatus.SCHEDULED
                        && s.getStartsAt().isAfter(now))
                .count();

        long totalReservations = bookingRepository.count();

        BigDecimal monthlyRevenue = paymentRepository.findAll().stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DashboardStatsResponse(
                totalMembers,
                activeMembers,
                activeSubscriptions,
                monthlyRevenue,
                "MAD",
                0L,
                upcomingSessions,
                totalReservations
        );
    }
}