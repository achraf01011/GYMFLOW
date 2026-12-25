package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Booking;
import com.gymflow.backend.models.entities.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID>, JpaSpecificationExecutor<Booking> {

    long countBySessionIdAndStatusIn(UUID sessionId, Collection<BookingStatus> statuses);

    boolean existsBySessionIdAndMemberIdAndStatusIn(
            UUID sessionId, UUID memberId, Collection<BookingStatus> statuses);

    Optional<Booking> findFirstBySessionIdAndMemberIdOrderByCreatedAtDesc(UUID sessionId, UUID memberId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select booking from Booking booking where booking.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") UUID id);

    @Query("select booking.session.id from Booking booking where booking.id = :id")
    Optional<UUID> findSessionIdById(@Param("id") UUID id);

    @Override
    List<Booking> findAll(Specification<Booking> specification, Sort sort);
}