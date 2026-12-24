package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.CreateCourseRequest;
import com.gymflow.backend.api.dto.request.UpdateCourseRequest;
import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.CourseCategory;
import com.gymflow.backend.models.entities.CourseLevel;
import com.gymflow.backend.models.repositories.CourseRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private SessionRepository sessionRepository;

    @InjectMocks
    private CourseService courseService;

    @Test
    void createsCourseFromRequest() {
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> {
            Course course = invocation.getArgument(0);
            course.setId(UUID.randomUUID());
            return course;
        });

        var response = courseService.createCourse(new CreateCourseRequest(
                "Yoga", CourseCategory.MIND_BODY, "Flow class", 45, CourseLevel.BEGINNER));

        assertEquals("Yoga", response.name());
        assertEquals(CourseCategory.MIND_BODY, response.category());
        assertEquals(45, response.durationMinutes());
        assertEquals(CourseLevel.BEGINNER, response.level());
    }

    @Test
    void updateReturnsNotFoundForUnknownCourse() {
        UUID courseId = UUID.randomUUID();
        when(courseRepository.findById(courseId)).thenReturn(Optional.empty());

        ApiException exception = assertThrows(ApiException.class, () -> courseService.updateCourse(
                courseId, new UpdateCourseRequest("Yoga", null, null, 45, null)));

        assertEquals("COURSE_NOT_FOUND", exception.getCode());
    }

    @Test
    void refusesToDeleteCourseUsedBySession() {
        UUID courseId = UUID.randomUUID();
        when(courseRepository.findById(courseId)).thenReturn(Optional.of(new Course()));
        when(sessionRepository.existsByCourseId(courseId)).thenReturn(true);

        ApiException exception = assertThrows(ApiException.class, () -> courseService.deleteCourse(courseId));

        assertEquals("COURSE_IN_USE", exception.getCode());
        verify(courseRepository, never()).delete(any(Course.class));
    }
}