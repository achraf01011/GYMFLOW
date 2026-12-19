
package com.gymflow.backend.models.services;

import com.gymflow.backend.api.dto.response.PlanResponse;
import com.gymflow.backend.models.repositories.PlanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PlanService {

    private final PlanRepository planRepository;

    public PlanService(PlanRepository planRepository) {
        this.planRepository = planRepository;
    }

    @Transactional(readOnly = true)
    public List<PlanResponse> getActivePlans() {
        return planRepository.findByActiveTrue()
                .stream()
                .map(PlanResponse::from)
                .toList();
    }
}
