package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.models.entities.Booking;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    private static final String MEMBER_EMAIL = "member@example.test";

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private SubscriptionRepository subscriptionRepository;

    private BookingService bookingService;
    private Member member;
    private ScheduledSession session;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T12:00:00Z"), ZoneOffset.UTC);
        bookingService = new BookingService(
                bookingRepository, sessionRepository, memberRepository, subscriptionRepository, clock);
        member = new Member();
        member.setId(UUID.randomUUID());
        member.setFirstName("Amina");
        member.setLastName("Test");
        member.setEmail(MEMBER_EMAIL);
        session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setCourse(course());
        session.setCoachEmail("coach@example.test");
        session.setCoachId(UUID.randomUUID());
        session.setCoachName("Coach Test");
        session.setLocationId("loc-1");
        session.setStartsAt(Instant.parse("2026-03-04T10:00:00Z"));
        session.setEndsAt(Instant.parse("2026-03-04T11:00:00Z"));
        session.setCapacity(1);
        session.setStatus(SessionStatus.SCHEDULED);
    }

    @Test
    void createsBookingWithAuthenticatedMemberAndActiveSubscription() {
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(subscriptionRepository
                .existsByMemberIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        member.getId(), SubscriptionStatus.ACTIVE,
                        LocalDate.of(2026, 3, 2), LocalDate.of(2026, 3, 2)))
                .thenReturn(true);
        when(bookingRepository.existsBySessionIdAndMemberIdAndStatusIn(eq(session.getId()), eq(member.getId()), any()))
                .thenReturn(false);
        when(bookingRepository.countBySessionIdAndStatusIn(eq(session.getId()), any())).thenReturn(0L);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(UUID.randomUUID());
            booking.setCreatedAt(Instant.parse("2026-03-02T12:00:00Z"));
            return booking;
        });

        var response = bookingService.createBooking(session.getId(), MEMBER_EMAIL);

        assertEquals(member.getId(), response.memberId());
        assertEquals("Amina Test", response.memberDisplayName());
        assertEquals(BookingStatus.BOOKED, response.status());
        verify(bookingRepository).save(any(Booking.class));
        verify(sessionRepository).findByIdForUpdate(session.getId());
    }

    @Test
    void rejectsBookingWithoutActiveSubscription() {
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(subscriptionRepository
                .existsByMemberIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        member.getId(), SubscriptionStatus.ACTIVE,
                        LocalDate.of(2026, 3, 2), LocalDate.of(2026, 3, 2)))
                .thenReturn(false);

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.createBooking(session.getId(), MEMBER_EMAIL));

        assertEquals("SUBSCRIPTION_REQUIRED", exception.getCode());
        assertEquals(403, exception.getStatus().value());
    }

    @Test
    void rejectsDuplicateActiveBooking() {
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(subscriptionRepository
                .existsByMemberIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        eq(member.getId()), eq(SubscriptionStatus.ACTIVE), any(), any()))
                .thenReturn(true);
        when(bookingRepository.existsBySessionIdAndMemberIdAndStatusIn(eq(session.getId()), eq(member.getId()), any()))
                .thenReturn(true);

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.createBooking(session.getId(), MEMBER_EMAIL));

        assertEquals("ALREADY_RESERVED", exception.getCode());
    }

    @Test
    void rejectsFullSession() {
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(subscriptionRepository
                .existsByMemberIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        eq(member.getId()), eq(SubscriptionStatus.ACTIVE), any(), any()))
                .thenReturn(true);
        when(bookingRepository.existsBySessionIdAndMemberIdAndStatusIn(eq(session.getId()), eq(member.getId()), any()))
                .thenReturn(false);
        when(bookingRepository.countBySessionIdAndStatusIn(eq(session.getId()), any())).thenReturn(1L);

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.createBooking(session.getId(), MEMBER_EMAIL));

        assertEquals("SESSION_FULL", exception.getCode());
    }

    @Test
    void rejectsCancelledSession() {
        session.setStatus(SessionStatus.CANCELLED);
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.createBooking(session.getId(), MEMBER_EMAIL));

        assertEquals("SESSION_CANCELLED", exception.getCode());
    }

    @Test
    void rejectsCompletedSession() {
        session.setStatus(SessionStatus.COMPLETED);
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.createBooking(session.getId(), MEMBER_EMAIL));

        assertEquals("SESSION_NOT_BOOKABLE", exception.getCode());
    }

    @Test
    void cancellationReleasesBookingForAnAdherentOwner() {
        Booking booking = booking(BookingStatus.BOOKED, member);
        when(bookingRepository.findSessionIdById(booking.getId())).thenReturn(Optional.of(session.getId()));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.findByIdForUpdate(booking.getId())).thenReturn(Optional.of(booking));
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));

        bookingService.cancelBooking(booking.getId(), "ADHERENT", MEMBER_EMAIL);

        assertEquals(BookingStatus.CANCELLED, booking.getStatus());
        verify(bookingRepository).save(booking);
    }

    @Test
    void adherentCannotCancelAnotherMembersBooking() {
        Member anotherMember = new Member();
        anotherMember.setId(UUID.randomUUID());
        Booking booking = booking(BookingStatus.BOOKED, anotherMember);
        when(bookingRepository.findSessionIdById(booking.getId())).thenReturn(Optional.of(session.getId()));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.findByIdForUpdate(booking.getId())).thenReturn(Optional.of(booking));
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.cancelBooking(booking.getId(), "ADHERENT", MEMBER_EMAIL));

        assertEquals("FORBIDDEN", exception.getCode());
    }

    @Test
    void checkedInBookingCannotBeCancelled() {
        Booking booking = booking(BookingStatus.CHECKED_IN, member);
        when(bookingRepository.findSessionIdById(booking.getId())).thenReturn(Optional.of(session.getId()));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.findByIdForUpdate(booking.getId())).thenReturn(Optional.of(booking));
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.cancelBooking(booking.getId(), "ADHERENT", MEMBER_EMAIL));

        assertEquals("BOOKING_NOT_CANCELLABLE", exception.getCode());
    }

    @Test
    void adherentBookingListIgnoresEveryOptionalFilter() {
        when(memberRepository.findByEmailIgnoreCase(MEMBER_EMAIL)).thenReturn(Optional.of(member));
        when(bookingRepository.findAll(
                ArgumentMatchers.<Specification<Booking>>any(),
                any(Sort.class))).thenReturn(java.util.List.of());

        var result = bookingService.getBookings(
                "ADHERENT", MEMBER_EMAIL, "not-a-uuid", "also-not-a-uuid", "not-a-monday");

        assertTrue(result.isEmpty());
        verify(memberRepository).findByEmailIgnoreCase(MEMBER_EMAIL);
        verify(bookingRepository).findAll(
                ArgumentMatchers.<Specification<Booking>>any(),
                any(Sort.class));
    }

    @Test
    void coachCanCancelBookingForTheirOwnSession() {
        Booking booking = booking(BookingStatus.BOOKED, member);
        when(bookingRepository.findSessionIdById(booking.getId())).thenReturn(Optional.of(session.getId()));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.findByIdForUpdate(booking.getId())).thenReturn(Optional.of(booking));

        bookingService.cancelBooking(booking.getId(), "COACH", "coach@example.test");

        assertEquals(BookingStatus.CANCELLED, booking.getStatus());
        verify(bookingRepository).save(booking);
    }

    @Test
    void coachCannotCancelBookingForAnotherCoachsSession() {
        Booking booking = booking(BookingStatus.BOOKED, member);
        when(bookingRepository.findSessionIdById(booking.getId())).thenReturn(Optional.of(session.getId()));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.findByIdForUpdate(booking.getId())).thenReturn(Optional.of(booking));

        ApiException exception = assertThrows(ApiException.class,
                () -> bookingService.cancelBooking(booking.getId(), "COACH", "other-coach@example.test"));

        assertEquals("FORBIDDEN", exception.getCode());
    }

    @Test
    void adminCanCancelAnyBooking() {
        Member anotherMember = new Member();
        anotherMember.setId(UUID.randomUUID());
        Booking booking = booking(BookingStatus.BOOKED, anotherMember);
        when(bookingRepository.findSessionIdById(booking.getId())).thenReturn(Optional.of(session.getId()));
        when(sessionRepository.findByIdForUpdate(session.getId())).thenReturn(Optional.of(session));
        when(bookingRepository.findByIdForUpdate(booking.getId())).thenReturn(Optional.of(booking));

        bookingService.cancelBooking(booking.getId(), "ADMIN", "admin@example.test");

        assertEquals(BookingStatus.CANCELLED, booking.getStatus());
        verify(bookingRepository).save(booking);
    }

    private Booking booking(BookingStatus status, Member bookingMember) {
        Booking booking = new Booking();
        booking.setId(UUID.randomUUID());
        booking.setSession(session);
        booking.setMember(bookingMember);
        booking.setStatus(status);
        booking.setCreatedAt(Instant.parse("2026-03-01T10:00:00Z"));
        return booking;
    }

    private static Course course() {
        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setName("Spin");
        return course;
    }
}