package com.gymflow.backend.models.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "progress_records")
@Getter
@Setter
@NoArgsConstructor
public class ProgressRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID memberId;

    @Column(nullable = false)
    private Instant measurementDate;

    @Column
    private Double weight;

    @Column
    private Double height;

    @Column
    private Double bodyFatPercentage;

    @Column
    private Double waistCircumference;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void setCreationTime() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
        if (measurementDate == null) {
            measurementDate = Instant.now();
        }
    }
}