package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.CreateCourseRequest;
import com.gymflow.backend.api.dto.request.UpdateCourseRequest;
import com.gymflow.backend.api.dto.response.CourseResponse;
import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.CourseCategory;
import com.gymflow.backend.models.entities.CourseLevel;
import com.gymflow.backend.models.repositories.CourseRepository;
import com.gymflow.backend.models.repositories.SessionRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final SessionRepository sessionRepository;

    public CourseService(CourseRepository courseRepository, SessionRepository sessionRepository) {
        this.courseRepository = courseRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getCourses() {
        return courseRepository.findAll().stream().map(CourseResponse::from).toList();
    }

    @Transactional
    public CourseResponse createCourse(CreateCourseRequest request) {
        Course course = new Course();
        apply(course, request.name(), request.category(), request.description(),
                request.durationMinutes(), request.level());
        return CourseResponse.from(courseRepository.save(course));
    }

    @Transactional
    public CourseResponse updateCourse(UUID courseId, UpdateCourseRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "COURSE_NOT_FOUND", "Course not found."));
        apply(course, request.name(), request.category(), request.description(),
                request.durationMinutes(), request.level());
        return CourseResponse.from(courseRepository.save(course));
    }

    @Transactional
    public void deleteCourse(UUID courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND, "COURSE_NOT_FOUND", "Course not found."));
        if (sessionRepository.existsByCourseId(courseId)) {
            throw new ApiException(
                    HttpStatus.CONFLICT, "COURSE_IN_USE", "Course has scheduled sessions.");
        }

        try {
            courseRepository.delete(course);
            courseRepository.flush();
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(
                    HttpStatus.CONFLICT, "COURSE_IN_USE", "Course has scheduled sessions.");
        }
    }

    private static void apply(
            Course course,
            String name,
            CourseCategory category,
            String description,
            int durationMinutes,
            CourseLevel level) {
        course.setName(name.trim());
        course.setCategory(category);
        course.setDescription(description);
        course.setDurationMinutes(durationMinutes);
        course.setLevel(level);
    }
}