package com.gymflow.backend.api.controllers;

import com.gymflow.backend.api.dto.request.CreateMemberRequest;
import com.gymflow.backend.api.dto.request.LinkMemberAccountRequest;
import com.gymflow.backend.api.dto.response.MemberPageResponse;
import com.gymflow.backend.api.dto.response.MemberResponse;
import com.gymflow.backend.models.entities.MemberStatus;
import com.gymflow.backend.models.services.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;
import com.gymflow.backend.api.dto.request.UpdateMemberRequest;
import org.springframework.web.bind.annotation.PatchMapping;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    @PostMapping
    public ResponseEntity<MemberResponse> create(@Valid @RequestBody CreateMemberRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(memberService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MemberResponse> get(@PathVariable UUID id) {
        return ResponseEntity.ok(memberService.get(id));
    }

    @GetMapping
    public ResponseEntity<MemberPageResponse> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) MemberStatus status) {
        return ResponseEntity.ok(memberService.list(page, pageSize, search, status));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<MemberResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateMemberRequest request) {

        return ResponseEntity.ok(memberService.update(id, request));
    }

    @PostMapping("/{id}/link-account")
    public ResponseEntity<MemberResponse> linkAccount(
            @PathVariable UUID id,
            @Valid @RequestBody LinkMemberAccountRequest request) {
        return ResponseEntity.ok(memberService.linkAccount(id, request));
    }
}
