package com.gymflow.backend.api.dto.response;

import com.gymflow.backend.models.entities.Booking;
import com.gymflow.backend.models.entities.BookingStatus;

import java.time.Instant;
import java.util.UUID;

public record BookingResponse(
        UUID id,
        UUID sessionId,
        String courseTitle,
        Instant startsAt,
        Instant endsAt,
        UUID memberId,
        String memberDisplayName,
        BookingStatus status,
        Instant createdAt
) {
    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getSession().getId(),
                booking.getSession().getCourse().getName(),
                booking.getSession().getStartsAt(),
                booking.getSession().getEndsAt(),
                booking.getMember().getId(),
                (booking.getMember().getFirstName() + " " + booking.getMember().getLastName()).trim(),
                booking.getStatus(),
                booking.getCreatedAt());
    }
}