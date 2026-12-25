package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.response.BookingResponse;
import com.gymflow.backend.api.dto.response.CourseResponse;
import com.gymflow.backend.api.dto.response.SessionResponse;
import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.CourseCategory;
import com.gymflow.backend.models.entities.CourseLevel;
import com.gymflow.backend.models.entities.SessionStatus;
import com.gymflow.backend.models.services.BookingService;
import com.gymflow.backend.models.services.CourseService;
import com.gymflow.backend.models.services.SessionService;
import com.gymflow.backend.security.CustomUserDetailsService;
import com.gymflow.backend.security.JwtAuthenticationFilter;
import com.gymflow.backend.security.JwtService;
import com.gymflow.backend.security.RestAccessDeniedHandler;
import com.gymflow.backend.security.RestAuthenticationEntryPoint;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        CourseController.class,
        SessionController.class,
        BookingController.class
})
@Import({
        com.gymflow.backend.config.SecurityConfig.class,
        JwtAuthenticationFilter.class,
        RestAccessDeniedHandler.class,
        RestAuthenticationEntryPoint.class
})
class SprintThreeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CourseService courseService;

    @MockitoBean
    private SessionService sessionService;

    @MockitoBean
    private BookingService bookingService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @Test
    void unauthenticatedRequestIsRejectedWithApiError() throws Exception {
        mockMvc.perform(get("/api/v1/classes"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void allRolesCanReadCourseCatalogue() throws Exception {
        when(courseService.getCourses()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/classes").with(user("member@example.test").roles("ADHERENT")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/classes").with(user("coach@example.test").roles("COACH")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/classes").with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void adherentCannotCreateCourseButCoachCan() throws Exception {
        String body = """
                {"name":"Yoga","category":"MIND_BODY","description":"Flow","durationMinutes":45,"level":"BEGINNER"}
                """;
        CourseResponse response = new CourseResponse(
                UUID.randomUUID(), "Yoga", CourseCategory.MIND_BODY, "Flow", 45, CourseLevel.BEGINNER);
        when(courseService.createCourse(any())).thenReturn(response);

        mockMvc.perform(post("/api/v1/classes")
                        .with(user("member@example.test").roles("ADHERENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/classes")
                        .with(user("coach@example.test").roles("COACH"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Yoga"));

        UUID classId = UUID.randomUUID();
        mockMvc.perform(put("/api/v1/classes/{classId}", classId)
                        .with(user("member@example.test").roles("ADHERENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/v1/classes/{classId}", classId)
                        .with(user("member@example.test").roles("ADHERENT")))
                .andExpect(status().isForbidden());
    }

    @Test
    void courseCreationValidatesRequiredFields() throws Exception {
        mockMvc.perform(post("/api/v1/classes")
                        .with(user("admin@example.test").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Yoga\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void allRolesCanReadSessionsAndAdherentCanCreateBooking() throws Exception {
        UUID sessionId = UUID.randomUUID();
        SessionResponse session = new SessionResponse(
                sessionId, UUID.randomUUID(), "Yoga", UUID.randomUUID(), "Coach", "loc-1", null,
                Instant.parse("2026-03-04T10:00:00Z"), Instant.parse("2026-03-04T11:00:00Z"),
                10, 0, 10, SessionStatus.SCHEDULED, null);
        when(sessionService.getWeek(eq("2026-03-02"), eq(null), any(), anyBoolean())).thenReturn(List.of(session));
        when(sessionService.getSession(eq(sessionId), any(), anyBoolean())).thenReturn(session);

        mockMvc.perform(get("/api/v1/sessions").param("weekOf", "2026-03-02")
                        .with(user("member@example.test").roles("ADHERENT")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/sessions/{sessionId}", sessionId)
                        .with(user("coach@example.test").roles("COACH")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/sessions")
                        .param("weekOf", "2026-03-02")
                        .with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isOk());

        when(bookingService.createBooking(eq(sessionId), eq("member@example.test"))).thenReturn(
                new BookingResponse(UUID.randomUUID(), sessionId, "Yoga", session.startsAt(), session.endsAt(),
                        UUID.randomUUID(), "Member", BookingStatus.BOOKED, Instant.now()));
        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", sessionId)
                        .with(user("coach@example.test").roles("COACH")))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", sessionId)
                        .with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/sessions/{sessionId}/bookings", sessionId)
                        .with(user("member@example.test").roles("ADHERENT")))
                .andExpect(status().isCreated());
    }

    @Test
    void bookingReadAndCancellationAreAuthenticatedForAllRoles() throws Exception {
        UUID bookingId = UUID.randomUUID();
        when(bookingService.getBookings(any(), any(), any(), any(), any())).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/bookings").with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/bookings").with(user("coach@example.test").roles("COACH")))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/bookings").with(user("member@example.test").roles("ADHERENT")))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/v1/bookings/{bookingId}", bookingId)
                        .with(user("admin@example.test").roles("ADMIN")))
                .andExpect(status().isNoContent());

        verify(bookingService).cancelBooking(bookingId, "ADMIN", "admin@example.test");
    }
}