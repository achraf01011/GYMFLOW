package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Course;
import com.gymflow.backend.models.entities.CourseCategory;
import com.gymflow.backend.models.entities.CourseLevel;

import java.util.UUID;

public record CourseResponse(
        UUID id,
        String name,
        CourseCategory category,
        String description,
        int durationMinutes,
        CourseLevel level
) {
    public static CourseResponse from(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getName(),
                course.getCategory(),
                course.getDescription(),
                course.getDurationMinutes(),
                course.getLevel());
    }
}