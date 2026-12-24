package com.gymflow.backend.api.controllers;

import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.Booking;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.Member;
import com.gymflow.backend.models.entities.MemberStatus;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import com.gymflow.backend.models.repositories.BookingRepository;
import com.gymflow.backend.models.repositories.CourseRepository;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.PlanRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import com.gymflow.backend.models.repositories.SubscriptionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

@SpringBootTest
@AutoConfigureMockMvc
class SprintThreePersistenceIntegrationTest {

    private static final LocalDate SCHEDULE_MONDAY = LocalDate.of(2026, 3, 2);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private PlanRepository planRepository;

    @Autowired
    private SessionRepository sessionRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @BeforeEach
    void clearSprintThreeRecords() {
        bookingRepository.deleteAll();
        sessionRepository.deleteAll();
        subscriptionRepository.deleteAll();
        memberRepository.deleteAll();
        courseRepository.deleteAll();
    }

    @Test
    @WithMockUser(username = "admin@example.test", roles = "ADMIN")
    void courseCrudPersistsAndProtectsCoursesInUse() throws Exception {
        String request = """
                {"name":"Pilates","category":"MIND_BODY","description":"Core","durationMinutes":50,"level":"ALL_LEVELS"}
                """;

        String response = mockMvc.perform(post("/api/v1/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Pilates"))
                .andReturn().getResponse().getContentAsString();
        UUID courseId = UUID.fromString(response.substring(response.indexOf("\"id\":\"") + 6,
                response.indexOf("\"", response.indexOf("\"id\":\"") + 6)));

        mockMvc.perform(put("/api/v1/classes/{classId}", courseId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Pilates Plus\",\"durationMinutes\":55}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Pilates Plus"));
        mockMvc.perform(get("/api/v1/classes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(courseId.toString()))
                .andExpect(jsonPath("$[0].name").value("Pilates Plus"));

        sessionRepository.saveAndFlush(session(courseRepository.findById(courseId).orElseThrow(), "coach@example.test"));

        mockMvc.perform(delete("/api/v1/classes/{classId}", courseId))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("COURSE_IN_USE"));

        Course unusedCourse = courseRepository.saveAndFlush(course("Stretching"));
        mockMvc.perform(delete("/api/v1/classes/{classId}", unusedCourse.getId()))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(username = "member@example.test", roles = "ADHERENT")
    void weeklyScheduleUsesHalfOpenWeekAndLocationFilter() throws Exception {
        Course course = courseRepository.saveAndFlush(course("Yoga"));
        ScheduledSession inWeek = session(course, "coach@example.test");
        inWeek.setStartsAt(SCHEDULE_MONDAY.atStartOfDay().toInstant(ZoneOffset.UTC));
        inWeek.setEndsAt(inWeek.getStartsAt().plusSeconds(3600));
        inWeek.setLocationId("loc-a");
        sessionRepository.saveAndFlush(inWeek);

        ScheduledSession nextWeek = session(course, "coach@example.test");
        nextWeek.setStartsAt(SCHEDULE_MONDAY.plusWeeks(1).atStartOfDay().toInstant(ZoneOffset.UTC));
        nextWeek.setEndsAt(nextWeek.getStartsAt().plusSeconds(3600));
        nextWeek.setLocationId("loc-a");
        sessionRepository.saveAndFlush(nextWeek);

        mockMvc.perform(get("/api/v1/sessions")
                        .param("weekOf", "2026-03-02")
                        .param("locationId", "loc-a"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(inWeek.getId().toString()));

        mockMvc.perform(get("/api/v1/sessions").param("weekOf", "2026-03-03"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_WEEK_START"));
    }

    @Test
    @WithMockUser(username = "member@example.test", roles = "ADHERENT")
    void bookingRequiresSubscriptionRejectsDuplicatesAndReleasesSeatOnCancellation() throws Exception {
        Course course = courseRepository.saveAndFlush(course("Spin"));
        ScheduledSession session = sessionRepository.saveAndFlush(session(course, "coach@example.test"));
        Member member = member("member@example.test");

        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", session.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("SUBSCRIPTION_REQUIRED"));

        activeSubscription(member);
        Member secondMember = member("second-member@example.test");
        activeSubscription(secondMember);
        UUID bookingId = UUID.fromString(mockMvc.perform(post(
                                "/api/v1/sessions/{sessionId}/bookings", session.getId()))
                        .andExpect(status().isCreated())
                        .andExpect(jsonPath("$.status").value("BOOKED"))
                        .andReturn().getResponse().getContentAsString()
                        .split("\\\"id\\\":\\\"")[1].split("\\\"")[0]);

        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", session.getId()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ALREADY_RESERVED"));
        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", session.getId())
                        .with(user("second-member@example.test").roles("ADHERENT")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SESSION_FULL"));
        mockMvc.perform(get("/api/v1/sessions/{sessionId}", session.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookedSeats").value(1))
                .andExpect(jsonPath("$.myReservationStatus").value("BOOKED"));
        mockMvc.perform(get("/api/v1/bookings")
                        .param("sessionId", "not-a-uuid")
                        .param("weekOf", "not-a-date"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].memberEmail").doesNotExist());

        mockMvc.perform(delete("/api/v1/bookings/{bookingId}", bookingId))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/sessions/{sessionId}", session.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookedSeats").value(0))
                .andExpect(jsonPath("$.availableSeats").value(1))
                .andExpect(jsonPath("$.myReservationStatus").value("CANCELLED"));
    }

    @Test
    @WithMockUser(username = "expired-member@example.test", roles = "ADHERENT")
    void expiredSubscriptionCannotBook() throws Exception {
        Course course = courseRepository.saveAndFlush(course("Dance"));
        ScheduledSession session = sessionRepository.saveAndFlush(session(course, "coach@example.test"));
        Member member = member("expired-member@example.test");
        activeSubscription(member);
        Subscription subscription = subscriptionRepository.findByMemberId(member.getId()).get(0);
        subscription.setEndDate(LocalDate.now(ZoneOffset.UTC).minusDays(1));
        subscriptionRepository.saveAndFlush(subscription);

        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", session.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("SUBSCRIPTION_REQUIRED"));
    }

    @Test
    void bookingsAreScopedToCoachAndAdherentAndAdminCanSeeAll() throws Exception {
        Course course = courseRepository.saveAndFlush(course("Boxing"));
        ScheduledSession coachSession = session(course, "coach@example.test");
        coachSession.setStartsAt(Instant.parse("2026-03-03T10:00:00Z"));
        ScheduledSession otherSession = session(course, "other-coach@example.test");
        otherSession.setStartsAt(Instant.parse("2026-03-03T11:00:00Z"));
        sessionRepository.saveAndFlush(coachSession);
        sessionRepository.saveAndFlush(otherSession);
        Member firstMember = member("first-member@example.test");
        Member secondMember = member("second-member@example.test");
        Booking firstBooking = booking(coachSession, firstMember);
        Booking secondBooking = booking(otherSession, secondMember);
        bookingRepository.saveAndFlush(firstBooking);
        bookingRepository.saveAndFlush(secondBooking);

        mockMvc.perform(get("/api/v1/bookings")
                        .with(user("coach@example.test").roles("COACH")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(firstBooking.getId().toString()));
        mockMvc.perform(get("/api/v1/bookings")
                        .param("sessionId", "not-a-uuid")
                        .param("classId", "not-a-uuid")
                        .param("weekOf", "not-a-date")
                        .with(user("second-member@example.test").roles("ADHERENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(secondBooking.getId().toString()));
        mockMvc.perform(get("/api/v1/bookings")
                        .with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void concurrentBookingsCannotExceedCapacity() throws Exception {
        Course course = courseRepository.saveAndFlush(course("Rowing"));
        ScheduledSession session = sessionRepository.saveAndFlush(session(course, "coach@example.test"));
        Member firstMember = member("race-one@example.test");
        Member secondMember = member("race-two@example.test");
        activeSubscription(firstMember);
        activeSubscription(secondMember);

        ExecutorService executor = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        try {
            Future<Integer> firstResult = executor.submit(() -> tryBooking(
                    session.getId(), "race-one@example.test", ready, start));
            Future<Integer> secondResult = executor.submit(() -> tryBooking(
                    session.getId(), "race-two@example.test", ready, start));
            ready.await(5, TimeUnit.SECONDS);
            start.countDown();

            int firstStatus = firstResult.get(10, TimeUnit.SECONDS);
            int secondStatus = secondResult.get(10, TimeUnit.SECONDS);
            assertEquals(1, (firstStatus == 201 ? 1 : 0) + (secondStatus == 201 ? 1 : 0));
            assertEquals(1, (firstStatus == 409 ? 1 : 0) + (secondStatus == 409 ? 1 : 0));
            assertEquals(1, bookingRepository.countBySessionIdAndStatusIn(
                    session.getId(), java.util.List.of(BookingStatus.BOOKED, BookingStatus.CHECKED_IN)));
        } finally {
            executor.shutdownNow();
        }
    }

    private Course course(String name) {
        Course course = new Course();
        course.setName(name);
        course.setDurationMinutes(45);
        return course;
    }

    private ScheduledSession session(Course course, String coachEmail) {
        ScheduledSession session = new ScheduledSession();
        session.setCourse(course);
        session.setCoachId(UUID.randomUUID());
        session.setCoachEmail(coachEmail);
        session.setCoachName("Coach Test");
        session.setLocationId("loc-a");
        session.setStartsAt(Instant.parse("2026-03-03T10:00:00Z"));
        session.setEndsAt(Instant.parse("2026-03-03T11:00:00Z"));
        session.setCapacity(1);
        session.setStatus(SessionStatus.SCHEDULED);
        return session;
    }

    private Member member(String email) {
        Member member = new Member();
        member.setFirstName("Amina");
        member.setLastName("Test");
        member.setEmail(email);
        member.setPhone("0600000000");
        member.setLocationId("loc-a");
        member.setStatus(MemberStatus.ACTIVE);
        return memberRepository.saveAndFlush(member);
    }

    private void activeSubscription(Member member) {
        Subscription subscription = new Subscription();
        subscription.setMember(member);
        subscription.setPlan(planRepository.findAll().get(0));
        subscription.setStartDate(LocalDate.now(ZoneOffset.UTC).minusDays(1));
        subscription.setEndDate(LocalDate.now(ZoneOffset.UTC).plusDays(30));
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscriptionRepository.saveAndFlush(subscription);
    }

    private Booking booking(ScheduledSession session, Member member) {
        Booking booking = new Booking();
        booking.setSession(session);
        booking.setMember(member);
        booking.setStatus(BookingStatus.BOOKED);
        booking.setCreatedAt(Instant.parse("2026-03-01T10:00:00Z"));
        return booking;
    }

    private int tryBooking(UUID sessionId, String email, CountDownLatch ready, CountDownLatch start)
            throws Exception {
        ready.countDown();
        if (!start.await(5, TimeUnit.SECONDS)) {
            throw new IllegalStateException("Concurrent booking test did not start.");
        }
        MvcResult result = mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", sessionId)
                        .with(user(email).roles("ADHERENT")))
                .andReturn();
        return result.getResponse().getStatus();
    }
}