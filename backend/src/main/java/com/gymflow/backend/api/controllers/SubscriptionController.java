
package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.CreateSubscriptionRequest;
import com.gymflow.backend.api.dto.response.SubscriptionResponse;
import com.gymflow.backend.models.services.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/members/{memberId}/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    public ResponseEntity<List<SubscriptionResponse>> getMemberSubscriptions(
            @PathVariable UUID memberId) {
        return ResponseEntity.ok(
                subscriptionService.getMemberSubscriptions(memberId));
    }

    @PostMapping
    public ResponseEntity<SubscriptionResponse> create(
            @PathVariable UUID memberId,
            @Valid @RequestBody CreateSubscriptionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(subscriptionService.create(memberId, request));
    }
}
