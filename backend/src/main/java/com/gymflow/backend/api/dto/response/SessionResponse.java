package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.BookingStatus;
import com.gymflow.backend.models.entities.ScheduledSession;
import com.gymflow.backend.models.entities.SessionStatus;

import java.time.Instant;
import java.util.UUID;

public record SessionResponse(
        UUID id,
        UUID classId,
        String courseTitle,
        UUID coachId,
        String coachName,
        String locationId,
        String room,
        Instant startsAt,
        Instant endsAt,
        int capacity,
        long bookedSeats,
        int availableSeats,
        SessionStatus status,
        BookingStatus myReservationStatus
) {
    public static SessionResponse from(
            ScheduledSession session,
            long bookedSeats,
            BookingStatus myReservationStatus) {
        return new SessionResponse(
                session.getId(),
                session.getCourse().getId(),
                session.getCourse().getName(),
                session.getCoachId(),
                session.getCoachName(),
                session.getLocationId(),
                session.getRoom(),
                session.getStartsAt(),
                session.getEndsAt(),
                session.getCapacity(),
                bookedSeats,
                session.getStatus() == SessionStatus.SCHEDULED
                        ? (int) Math.max(0L, (long) session.getCapacity() - bookedSeats)
                        : 0,
                session.getStatus(),
                myReservationStatus);
    }
}
