package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.SessionWriteRequest;
import com.gymflow.backend.api.dto.response.SessionResponse;
import com.gymflow.backend.api.dto.response.SessionManagementOptionsResponse;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.CourseRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.TreeSet;
import java.util.UUID;

@Service
public class SessionService {

    private static final List<BookingStatus> SEAT_CONSUMING_STATUSES =
            List.of(BookingStatus.BOOKED, BookingStatus.CHECKED_IN);

    private final SessionRepository sessionRepository;
    private final BookingRepository bookingRepository;
    private final MemberRepository memberRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public SessionService(
            SessionRepository sessionRepository,
            BookingRepository bookingRepository,
            MemberRepository memberRepository,
            CourseRepository courseRepository,
            UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.bookingRepository = bookingRepository;
        this.memberRepository = memberRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> getWeek(String weekOf, String locationId, String email, boolean adherent) {
        return getWeek(weekOf, locationId, email, adherent ? "ADHERENT" : "ADMIN");
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> getWeek(String weekOf, String locationId, String email, String role) {
        LocalDate monday = parseMonday(weekOf);
        Instant start = monday.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant end = monday.plusWeeks(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        List<ScheduledSession> sessions = locationId == null || locationId.isBlank()
                ? sessionRepository.findByStartsAtGreaterThanEqualAndStartsAtLessThanOrderByStartsAtAsc(start, end)
                : sessionRepository.findByStartsAtGreaterThanEqualAndStartsAtLessThanAndLocationIdOrderByStartsAtAsc(
                        start, end, locationId);
        UUID memberId = "ADHERENT".equals(role) ? memberIdForEmail(email) : null;
        return sessions.stream()
                .filter(session -> !"COACH".equals(role)
                        || normalizeEmail(session.getCoachEmail()).equals(normalizeEmail(email)))
                .map(session -> toResponse(session, memberId))
                .toList();
    }

    @Transactional(readOnly = true)
    public SessionManagementOptionsResponse getManagementOptions(String role, String email) {
        requireManagerRole(role);
        List<ScheduledSession> allSessions = sessionRepository.findAll();
        List<ScheduledSession> visible = allSessions.stream()
                .filter(session -> !"COACH".equals(role)
                        || normalizeEmail(session.getCoachEmail()).equals(normalizeEmail(email)))
                .toList();
        Map<UUID, SessionManagementOptionsResponse.CoachOption> coaches = new LinkedHashMap<>();
        if ("ADMIN".equals(role) || "COACH".equals(role)) {
            userRepository.findByRole(Role.COACH).forEach(user -> {
                String coachName = (user.getFirstName() != null ? user.getFirstName() : "") +
                        (user.getLastName() != null ? " " + user.getLastName() : "");
                if (coachName.trim().isEmpty()) {
                    coachName = user.getEmail();
                }
                UUID coachUuid = UUID.nameUUIDFromBytes(user.getEmail().getBytes());
                coaches.putIfAbsent(coachUuid,
                        new SessionManagementOptionsResponse.CoachOption(
                                coachUuid,
                                coachName.trim(),
                                user.getEmail()));
            });
        }
        TreeSet<String> locations = new TreeSet<>();
        if ("ADMIN".equals(role)) {
            memberRepository.findAll().stream().map(member -> member.getLocationId())
                    .filter(value -> value != null && !value.isBlank()).forEach(locations::add);
        }
        if (locations.isEmpty()) {
            locations.add("10000000-0000-4000-8000-000000000001");
        }
        return new SessionManagementOptionsResponse(List.copyOf(coaches.values()), List.copyOf(locations));
    }

    @Transactional(readOnly = true)
    public SessionResponse getSession(UUID sessionId, String email, boolean adherent) {
        ScheduledSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found."));
        UUID memberId = adherent ? memberIdForEmail(email) : null;
        return toResponse(session, memberId);
    }

    @Transactional
    public SessionResponse createSession(SessionWriteRequest request, String role, String email) {
        requireManagerRole(role);
        validateTimesAndCapacity(request);
        validateCoachAssignment(request, role, email);
        if ("ADMIN".equals(role) && normalizeEmail(request.coachEmail()).isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "COACH_EMAIL_REQUIRED",
                    "A coach email is required when creating a session.");
        }
        Course course = findCourse(request.classId());
        ScheduledSession session = new ScheduledSession();
        applyRequest(session, request, course, role, email);
        session.setStatus(SessionStatus.SCHEDULED);
        return toResponse(sessionRepository.save(session), null);
    }

    @Transactional
    public SessionResponse updateSession(UUID sessionId, SessionWriteRequest request, String role, String email) {
        requireManagerRole(role);
        ScheduledSession session = sessionRepository.findByIdForUpdate(sessionId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found."));
        requireOwnership(session, role, email);
        if (session.getStatus() != SessionStatus.SCHEDULED) {
            throw new ApiException(HttpStatus.CONFLICT, "SESSION_NOT_EDITABLE",
                    "Only scheduled sessions can be updated.");
        }
        validateTimesAndCapacity(request);
        validateCoachAssignment(request, role, email);
        long activeBookings = bookingRepository.countBySessionIdAndStatusIn(
                sessionId, SEAT_CONSUMING_STATUSES);
        if (request.capacity() < activeBookings) {
            throw new ApiException(HttpStatus.CONFLICT, "CAPACITY_BELOW_BOOKINGS",
                    "Capacity cannot be lower than active bookings.");
        }
        applyRequest(session, request, findCourse(request.classId()), role, email);
        return toResponse(sessionRepository.save(session), null);
    }

    @Transactional
    public SessionResponse cancelSession(UUID sessionId, String role, String email) {
        requireManagerRole(role);
        ScheduledSession session = sessionRepository.findByIdForUpdate(sessionId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Session not found."));
        requireOwnership(session, role, email);
        if (session.getStatus() != SessionStatus.SCHEDULED) {
            throw new ApiException(HttpStatus.CONFLICT, "SESSION_NOT_CANCELLABLE",
                    "Only scheduled sessions can be cancelled.");
        }
        // Preserve booking rows and statuses as history; cancellation is a soft state transition.
        session.setStatus(SessionStatus.CANCELLED);
        return toResponse(sessionRepository.save(session), null);
    }

    private Course findCourse(UUID classId) {
        return courseRepository.findById(classId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Course not found."));
    }

    private void applyRequest(ScheduledSession session, SessionWriteRequest request,
                              Course course, String role, String email) {
        session.setCourse(course);
        session.setCoachId(request.coachId());
        if ("COACH".equals(role)) {
            session.setCoachEmail(normalizeEmail(email));
        } else if (request.coachEmail() != null && !request.coachEmail().isBlank()) {
            session.setCoachEmail(normalizeEmail(request.coachEmail()));
        }
        session.setCoachName(request.coachName().trim());
        session.setLocationId(request.locationId().trim());
        session.setRoom(request.room() == null || request.room().isBlank() ? null : request.room().trim());
        session.setStartsAt(request.startsAt());
        session.setEndsAt(request.endsAt());
        session.setCapacity(request.capacity());
    }

    private void validateCoachAssignment(SessionWriteRequest request, String role, String email) {
        if ("COACH".equals(role) && !normalizeEmail(request.coachEmail()).equals(normalizeEmail(email))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN",
                    "A coach can only create or assign their own sessions.");
        }
        boolean knownCoach = userRepository.findByRole(Role.COACH).stream().anyMatch(user ->
                user.getEmail().equalsIgnoreCase(
                        "COACH".equals(role) ? email : request.coachEmail()));
        if (!knownCoach) {
            throw new ApiException(HttpStatus.CONFLICT, "COACH_PROFILE_UNAVAILABLE",
                    "The selected coach is not a registered coach account.");
        }
        boolean knownLocation = sessionRepository.findAll().stream().anyMatch(session ->
                session.getLocationId().equals(request.locationId().trim()));
        if (!knownLocation && "ADMIN".equals(role)) {
            knownLocation = memberRepository.findAll().stream().anyMatch(member ->
                    member.getLocationId().equals(request.locationId().trim()));
        }
        if (!knownLocation) {
            throw new ApiException(HttpStatus.NOT_FOUND, "LOCATION_NOT_FOUND",
                    "The selected location is not present in persisted club data.");
        }
    }

    private void requireManagerRole(String role) {
        if (!"ADMIN".equals(role) && !"COACH".equals(role)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "This role cannot manage sessions.");
        }
    }

    private void requireOwnership(ScheduledSession session, String role, String email) {
        if ("COACH".equals(role) && !normalizeEmail(session.getCoachEmail()).equals(normalizeEmail(email))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN",
                    "A coach can only manage their own sessions.");
        }
    }

    private void validateTimesAndCapacity(SessionWriteRequest request) {
        if (!request.endsAt().isAfter(request.startsAt())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_SESSION_TIME",
                    "Session end must be after its start.");
        }
        if (request.capacity() < 1) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CAPACITY",
                    "Session capacity must be at least one.");
        }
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
        return memberRepository.findByEmailIgnoreCase(normalizeEmail(email))
                .map(member -> member.getId())
                .orElse(null);
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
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
