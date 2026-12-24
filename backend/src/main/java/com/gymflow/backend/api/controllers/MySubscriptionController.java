package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.response.MySubscriptionResponse;
import com.gymflow.backend.models.services.SubscriptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/me")
public class MySubscriptionController {

    private final SubscriptionService subscriptionService;

    public MySubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping("/subscription")
    public ResponseEntity<MySubscriptionResponse> getMySubscription(Principal principal) {
        return ResponseEntity.ok(subscriptionService.getCurrentForAdherent(principal.getName()));
    }
}
