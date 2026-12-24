package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.response.BookingResponse;
import com.gymflow.backend.models.entities.Booking;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class BookingService {

    private static final List<BookingStatus> ACTIVE_RESERVATION_STATUSES =
            List.of(BookingStatus.BOOKED, BookingStatus.WAITLISTED, BookingStatus.CHECKED_IN);
    private static final List<BookingStatus> SEAT_CONSUMING_STATUSES =
            List.of(BookingStatus.BOOKED, BookingStatus.CHECKED_IN);

    private final BookingRepository bookingRepository;
    private final SessionRepository sessionRepository;
    private final MemberRepository memberRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final Clock clock;

    @Autowired
    public BookingService(
            BookingRepository bookingRepository,
            SessionRepository sessionRepository,
            MemberRepository memberRepository,
            SubscriptionRepository subscriptionRepository) {
        this(bookingRepository, sessionRepository, memberRepository, subscriptionRepository, Clock.systemUTC());
    }

    BookingService(
            BookingRepository bookingRepository,
            SessionRepository sessionRepository,
            MemberRepository memberRepository,
            SubscriptionRepository subscriptionRepository,
            Clock clock) {
        this.bookingRepository = bookingRepository;
        this.sessionRepository = sessionRepository;
        this.memberRepository = memberRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.clock = clock;
    }

    @Transactional
    public BookingResponse createBooking(UUID sessionId, String email) {
        Member member = findMember(email);
        ScheduledSession session = sessionRepository.findByIdForUpdate(sessionId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found."));

        if (session.getStatus() == SessionStatus.CANCELLED) {
            throw new ApiException(
                    HttpStatus.CONFLICT, "SESSION_CANCELLED", "Session has been cancelled.");
        }
        if (session.getStatus() == SessionStatus.COMPLETED) {
            throw new ApiException(
                    HttpStatus.CONFLICT, "SESSION_NOT_BOOKABLE", "Session is not bookable.");
        }

        LocalDate today = LocalDate.now(clock);
        boolean hasActiveSubscription = subscriptionRepository
                .existsByMemberIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        member.getId(), SubscriptionStatus.ACTIVE, today, today);
        if (!hasActiveSubscription) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "SUBSCRIPTION_REQUIRED",
                    "An active subscription is required to book a session.");
        }

        if (bookingRepository.existsBySessionIdAndMemberIdAndStatusIn(
                sessionId, member.getId(), ACTIVE_RESERVATION_STATUSES)) {
            throw new ApiException(
                    HttpStatus.CONFLICT, "ALREADY_RESERVED", "An active reservation already exists.");
        }

        long bookedSeats = bookingRepository.countBySessionIdAndStatusIn(
                sessionId, SEAT_CONSUMING_STATUSES);
        if (bookedSeats >= session.getCapacity()) {
            throw new ApiException(HttpStatus.CONFLICT, "SESSION_FULL", "This session is full.");
        }

        Booking booking = new Booking();
        booking.setSession(session);
        booking.setMember(member);
        booking.setStatus(BookingStatus.BOOKED);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getBookings(
            String role,
            String email,
            String sessionId,
            String classId,
            String weekOf) {
        UUID memberId = null;
        if ("ADHERENT".equals(role)) {
            memberId = findMemberOrNull(email).map(Member::getId).orElse(null);
            if (memberId == null) {
                return List.of();
            }
        }

        UUID filterSessionId = "ADHERENT".equals(role) ? null : parseUuidFilter(sessionId);
        UUID filterClassId = "ADHERENT".equals(role) ? null : parseUuidFilter(classId);

        Instant weekStart = null;
        Instant weekEnd = null;
        if (!"ADHERENT".equals(role) && weekOf != null && !weekOf.isBlank()) {
            LocalDate monday = SessionService.parseMonday(weekOf);
            weekStart = monday.atStartOfDay().toInstant(ZoneOffset.UTC);
            weekEnd = monday.plusWeeks(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        }

        Instant filterWeekStart = weekStart;
        Instant filterWeekEnd = weekEnd;
        UUID filterMemberId = memberId;
        Specification<Booking> specification = (root, query, criteriaBuilder) -> {
            Join<Object, Object> session = root.join("session");
            List<Predicate> predicates = new ArrayList<>();
            if (filterMemberId != null) {
                predicates.add(criteriaBuilder.equal(root.get("member").get("id"), filterMemberId));
            }
            if ("COACH".equals(role)) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.lower(session.get("coachEmail")), normalizeEmail(email)));
            }
            if (!"ADHERENT".equals(role)) {
                if (filterSessionId != null) {
                    predicates.add(criteriaBuilder.equal(session.get("id"), filterSessionId));
                }
                if (filterClassId != null) {
                    predicates.add(criteriaBuilder.equal(session.get("course").get("id"), filterClassId));
                }
                if (filterWeekStart != null) {
                    predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                            session.get("startsAt"), filterWeekStart));
                    predicates.add(criteriaBuilder.lessThan(session.get("startsAt"), filterWeekEnd));
                }
            }
            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };

        return bookingRepository.findAll(
                        specification,
                        Sort.by(Sort.Order.asc("session.startsAt"), Sort.Order.asc("createdAt")))
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Transactional
    public void cancelBooking(UUID bookingId, String role, String email) {
        UUID sessionId = bookingRepository.findSessionIdById(bookingId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "BOOKING_NOT_FOUND", "Booking not found."));
        ScheduledSession session = sessionRepository.findByIdForUpdate(sessionId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "BOOKING_NOT_FOUND", "Booking not found."));
        Booking booking = bookingRepository.findByIdForUpdate(bookingId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "BOOKING_NOT_FOUND", "Booking not found."));

        if (!isAuthorizedToCancel(booking, session, role, email)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN, "FORBIDDEN", "You cannot cancel this booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED
                || booking.getStatus() == BookingStatus.CHECKED_IN
                || booking.getStatus() == BookingStatus.NO_SHOW) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "BOOKING_NOT_CANCELLABLE",
                    "This booking cannot be cancelled.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    private boolean isAuthorizedToCancel(
            Booking booking, ScheduledSession session, String role, String email) {
        if ("ADMIN".equals(role)) {
            return true;
        }
        if ("COACH".equals(role)) {
            return session.getCoachEmail() != null
                    && session.getCoachEmail().equalsIgnoreCase(normalizeEmail(email));
        }
        if ("ADHERENT".equals(role)) {
            return findMemberOrNull(email)
                    .map(member -> member.getId().equals(booking.getMember().getId()))
                    .orElse(false);
        }
        return false;
    }

    private Member findMember(String email) {
        return findMemberOrNull(email).orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND, "MEMBER_NOT_FOUND", "Member profile not found for this account."));
    }

    private Optional<Member> findMemberOrNull(String email) {
        if (email == null || email.isBlank()) {
            return Optional.empty();
        }
        return memberRepository.findByEmailIgnoreCase(normalizeEmail(email));
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private static UUID parseUuidFilter(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return UUID.fromString(value);
        } catch (IllegalArgumentException exception) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST, "INVALID_FILTER", "Booking filters must use UUID identifiers.");
        }
    }
}