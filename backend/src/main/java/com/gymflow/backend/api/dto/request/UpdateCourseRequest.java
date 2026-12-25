package com.gymflow.backend.api.dto.request;

import com.gymflow.backend.models.entities.CourseCategory;
import com.gymflow.backend.models.entities.CourseLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateCourseRequest(
        @NotBlank String name,
        CourseCategory category,
        String description,
        @NotNull Integer durationMinutes,
        CourseLevel level
) {}