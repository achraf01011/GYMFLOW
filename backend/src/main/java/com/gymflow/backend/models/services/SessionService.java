package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.response.SessionResponse;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class SessionService {

    private static final List<BookingStatus> SEAT_CONSUMING_STATUSES =
            List.of(BookingStatus.BOOKED, BookingStatus.CHECKED_IN);

    private final SessionRepository sessionRepository;
    private final BookingRepository bookingRepository;
    private final MemberRepository memberRepository;

    public SessionService(
            SessionRepository sessionRepository,
            BookingRepository bookingRepository,
            MemberRepository memberRepository) {
        this.sessionRepository = sessionRepository;
        this.bookingRepository = bookingRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> getWeek(String weekOf, String locationId, String email, boolean adherent) {
        LocalDate monday = parseMonday(weekOf);
        Instant start = monday.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant end = monday.plusWeeks(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        List<ScheduledSession> sessions = locationId == null || locationId.isBlank()
                ? sessionRepository.findByStartsAtGreaterThanEqualAndStartsAtLessThanOrderByStartsAtAsc(start, end)
                : sessionRepository.findByStartsAtGreaterThanEqualAndStartsAtLessThanAndLocationIdOrderByStartsAtAsc(
                        start, end, locationId);
        UUID memberId = adherent ? memberIdForEmail(email) : null;
        return sessions.stream()
                .map(session -> toResponse(session, memberId))
                .toList();
    }

    @Transactional(readOnly = true)
    public SessionResponse getSession(UUID sessionId, String email, boolean adherent) {
        ScheduledSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found."));
        UUID memberId = adherent ? memberIdForEmail(email) : null;
        return toResponse(session, memberId);
    }

    private SessionResponse toResponse(ScheduledSession session, UUID memberId) {
        long bookedSeats = bookingRepository.countBySessionIdAndStatusIn(
                session.getId(), SEAT_CONSUMING_STATUSES);
        BookingStatus myStatus = memberId == null ? null : bookingRepository
                .findFirstBySessionIdAndMemberIdOrderByCreatedAtDesc(session.getId(), memberId)
                .map(booking -> booking.getStatus())
                .orElse(null);
        return SessionResponse.from(session, bookedSeats, myStatus);
    }

    private UUID memberIdForEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return memberRepository.findByEmailIgnoreCase(email.trim().toLowerCase(Locale.ROOT))
                .map(member -> member.getId())
                .orElse(null);
    }

    static LocalDate parseMonday(String weekOf) {
        try {
            LocalDate date = LocalDate.parse(weekOf);
            if (date.getDayOfWeek().getValue() != 1) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_WEEK_START",
                        "weekOf must be a Monday in YYYY-MM-DD format.");
            }
            return date;
        } catch (DateTimeParseException | NullPointerException exception) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_WEEK_START",
                    "weekOf must be a Monday in YYYY-MM-DD format.");
        }
    }
}