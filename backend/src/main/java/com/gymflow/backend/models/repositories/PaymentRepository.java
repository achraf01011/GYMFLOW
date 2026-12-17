package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    List<Payment> findByMemberId(UUID memberId);

    List<Payment> findBySubscriptionId(UUID subscriptionId);
}