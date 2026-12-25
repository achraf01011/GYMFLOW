package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.CreateCourseRequest;
import com.gymflow.backend.api.dto.request.UpdateCourseRequest;
import com.gymflow.backend.api.dto.response.CourseResponse;
import com.gymflow.backend.models.services.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/classes")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    public ResponseEntity<List<CourseResponse>> getCourses() {
        return ResponseEntity.ok(courseService.getCourses());
    }

    @PostMapping
    public ResponseEntity<CourseResponse> createCourse(@Valid @RequestBody CreateCourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createCourse(request));
    }

    @PutMapping("/{classId}")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable UUID classId,
            @Valid @RequestBody UpdateCourseRequest request) {
        return ResponseEntity.ok(courseService.updateCourse(classId, request));
    }

    @DeleteMapping("/{classId}")
    public ResponseEntity<Void> deleteCourse(@PathVariable UUID classId) {
        courseService.deleteCourse(classId);
        return ResponseEntity.noContent().build();
    }
}