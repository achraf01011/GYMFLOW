
package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Subscription;
import com.gymflow.backend.models.entities.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {

    List<Subscription> findByMemberId(UUID memberId);

    boolean existsByMemberIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            UUID memberId, SubscriptionStatus status, LocalDate startDate, LocalDate endDate);

    List<Subscription> findByMemberIdOrderByStartDateDesc(UUID memberId);
}
