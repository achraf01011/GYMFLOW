
package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {

    List<Subscription> findByMemberId(UUID memberId);

    List<Subscription> findByMemberIdOrderByStartDateDesc(UUID memberId);
}
