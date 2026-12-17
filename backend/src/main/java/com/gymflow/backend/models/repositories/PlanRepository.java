
package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Plan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PlanRepository extends JpaRepository<Plan, UUID> {

    List<Plan> findByActiveTrue();
}
