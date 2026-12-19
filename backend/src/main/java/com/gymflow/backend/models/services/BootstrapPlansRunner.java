package com.gymflow.backend.models.services;

import com.gymflow.backend.models.entities.Plan;
import com.gymflow.backend.models.repositories.PlanRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Component
public class BootstrapPlansRunner implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(BootstrapPlansRunner.class);

    private static final UUID MONTHLY_FITNESS_PLAN_ID =
            UUID.fromString("40000000-0000-4000-8000-000000000001");
    private static final UUID QUARTERLY_FITNESS_PLAN_ID =
            UUID.fromString("40000000-0000-4000-8000-000000000002");

    private final PlanRepository planRepository;

    public BootstrapPlansRunner(PlanRepository planRepository) {
        this.planRepository = planRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        initializePlan(
                MONTHLY_FITNESS_PLAN_ID,
                "Fitness mensuel",
                30,
                new BigDecimal("300"),
                List.of("Accès salle", "Cours collectifs"));
        initializePlan(
                QUARTERLY_FITNESS_PLAN_ID,
                "Fitness + piscine trimestriel",
                90,
                new BigDecimal("1200"),
                List.of("Accès salle", "Cours collectifs", "Piscine"));
    }

    private void initializePlan(
            UUID id,
            String name,
            int durationDays,
            BigDecimal price,
            List<String> features) {
        if (planRepository.existsById(id)) {
            logger.info("Bootstrap plan {} already exists; leaving it unchanged.", name);
            return;
        }

        Plan plan = new Plan();
        plan.setId(id);
        plan.setName(name);
        plan.setDurationDays(durationDays);
        plan.setPrice(price);
        plan.setCurrency("MAD");
        plan.getFeatures().addAll(features);
        plan.setActive(true);

        planRepository.save(plan);
        logger.info("Created bootstrap plan {}.", name);
    }
}