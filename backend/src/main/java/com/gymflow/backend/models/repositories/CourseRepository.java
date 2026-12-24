package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CourseRepository extends JpaRepository<Course, UUID> {
}