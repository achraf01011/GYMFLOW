package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.models.entities.Booking;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.Role;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.entities.User;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.CourseRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SessionServiceTest {

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SessionService sessionService;

    @Test
    void filtersSessionsByMondayWeekAndCalculatesPersonalizedSeats() {
        LocalDate monday = LocalDate.of(2026, 3, 2);
        Instant start = monday.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant end = monday.plusWeeks(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        UUID memberId = UUID.randomUUID();
        ScheduledSession session = session(2);
        Booking booking = new Booking();
        booking.setStatus(BookingStatus.CHECKED_IN);
        Member member = new Member();
        member.setId(memberId);

        when(sessionRepository.findByStartsAtGreaterThanEqualAndStartsAtLessThanOrderByStartsAtAsc(start, end))
                .thenReturn(List.of(session));
        when(memberRepository.findByEmailIgnoreCase("adherent@example.test"))
                .thenReturn(Optional.of(member));
        when(bookingRepository.countBySessionIdAndStatusIn(eq(session.getId()), any()))
                .thenReturn(3L);
        when(bookingRepository.findFirstBySessionIdAndMemberIdOrderByCreatedAtDesc(session.getId(), memberId))
                .thenReturn(Optional.of(booking));

        var result = sessionService.getWeek("2026-03-02", null, "adherent@example.test", true);

        assertEquals(1, result.size());
        assertEquals(3L, result.get(0).bookedSeats());
        assertEquals(0, result.get(0).availableSeats());
        assertEquals(BookingStatus.CHECKED_IN, result.get(0).myReservationStatus());
        verify(bookingRepository).countBySessionIdAndStatusIn(
                session.getId(), List.of(BookingStatus.BOOKED, BookingStatus.CHECKED_IN));
        verify(sessionRepository)
                .findByStartsAtGreaterThanEqualAndStartsAtLessThanOrderByStartsAtAsc(start, end);
    }

    @Test
    void nonAdherentHasNoPersonalizedReservationStatus() {
        ScheduledSession session = session(8);
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.countBySessionIdAndStatusIn(eq(session.getId()), any())).thenReturn(0L);

        var response = sessionService.getSession(session.getId(), "coach@example.test", false);

        assertNull(response.myReservationStatus());
        assertEquals(8, response.availableSeats());
    }

    @Test
    void rejectsNonMondayWeekStart() {
        ApiException exception = assertThrows(ApiException.class,
                () -> sessionService.getWeek("2026-03-03", null, "adherent@example.test", true));

        assertEquals("INVALID_WEEK_START", exception.getCode());
    }

    @Test
    void rejectsInvalidDateFormat() {
        ApiException exception = assertThrows(ApiException.class,
                () -> sessionService.getWeek("03-02-2026", null, "adherent@example.test", true));

        assertEquals("INVALID_WEEK_START", exception.getCode());
    }

    @Test
    void createsSessionForAdminWithPersistedCourseAndRealRequestIdentifiers() {
        Course course = new Course();
        UUID courseId = UUID.randomUUID();
        course.setId(courseId);
        UUID coachId = UUID.randomUUID();
        ScheduledSession coachProfile = session(8);
        coachProfile.setCoachId(coachId);
        coachProfile.setCoachEmail("coach@example.test");
        coachProfile.setLocationId("club-1");
        when(userRepository.findByRole(Role.COACH)).thenReturn(List.of(coachAccount()));
        when(courseRepository.findById(courseId)).thenReturn(Optional.of(course));
        when(sessionRepository.findAll()).thenReturn(List.of(coachProfile));
        when(sessionRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        var request = new com.gymflow.backend.api.dto.request.SessionWriteRequest(
                courseId, coachId, "coach@example.test", "Coach Test", "club-1", "Room A",
                Instant.parse("2027-04-01T10:00:00Z"), Instant.parse("2027-04-01T11:00:00Z"), 12);

        var response = sessionService.createSession(request, "ADMIN", "admin@example.test");

        assertEquals(courseId, response.classId());
        assertEquals(coachId, response.coachId());
        assertEquals(12, response.capacity());
        assertEquals(SessionStatus.SCHEDULED, response.status());
    }

    @Test
    void rejectsCapacityBelowActiveBookings() {
        ScheduledSession session = session(5);
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(sessionRepository.findAll()).thenReturn(List.of(session));
        when(userRepository.findByRole(Role.COACH)).thenReturn(List.of(coachAccount()));
        when(bookingRepository.countBySessionIdAndStatusIn(eq(session.getId()), any())).thenReturn(4L);
        var request = new com.gymflow.backend.api.dto.request.SessionWriteRequest(
                session.getCourse().getId(), session.getCoachId(), session.getCoachEmail(), session.getCoachName(),
                session.getLocationId(), session.getRoom(), session.getStartsAt(), session.getEndsAt(), 3);

        ApiException exception = assertThrows(ApiException.class,
                () -> sessionService.updateSession(session.getId(), request, "ADMIN", "admin@example.test"));

        assertEquals("CAPACITY_BELOW_BOOKINGS", exception.getCode());
    }

    @Test
    void coachCannotUpdateAnotherCoachsSession() {
        ScheduledSession session = session(5);
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        var request = new com.gymflow.backend.api.dto.request.SessionWriteRequest(
                session.getCourse().getId(), session.getCoachId(), session.getCoachEmail(), session.getCoachName(),
                session.getLocationId(), session.getRoom(), session.getStartsAt(), session.getEndsAt(), 5);

        ApiException exception = assertThrows(ApiException.class,
                () -> sessionService.updateSession(session.getId(), request, "COACH", "other@example.test"));

        assertEquals("FORBIDDEN", exception.getCode());
    }

    @Test
    void cancellationPreservesBookingsAndSoftCancelsSession() {
        ScheduledSession session = session(5);
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(sessionRepository.save(session)).thenReturn(session);

        var response = sessionService.cancelSession(session.getId(), "ADMIN", "admin@example.test");

        assertEquals(SessionStatus.CANCELLED, response.status());
        verify(sessionRepository).save(session);
    }

    private static ScheduledSession session(int capacity) {
        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setName("Yoga");
        ScheduledSession session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setCourse(course);
        session.setCapacity(capacity);
        session.setStatus(SessionStatus.SCHEDULED);
        session.setStartsAt(Instant.parse("2026-03-03T10:00:00Z"));
        session.setEndsAt(Instant.parse("2026-03-03T11:00:00Z"));
        session.setCoachId(UUID.randomUUID());
        session.setCoachEmail("coach@example.test");
        session.setCoachName("Coach");
        session.setLocationId("loc-1");
        return session;
    }

    private static User coachAccount() {
        User user = new User();
        user.setEmail("coach@example.test");
        user.setRole(Role.COACH);
        return user;
    }
}
