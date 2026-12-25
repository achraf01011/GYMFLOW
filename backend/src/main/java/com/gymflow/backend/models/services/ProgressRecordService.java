package com.gymflow.backend.models.services;

import com.gymflow.backend.api.ApiException;
import com.gymflow.backend.api.dto.request.CreateProgressRecordRequest;
import com.gymflow.backend.api.dto.response.ProgressRecordResponse;
import com.gymflow.backend.models.entities.ProgressRecord;
import com.gymflow.backend.models.repositories.MemberRepository;
import com.gymflow.backend.models.repositories.ProgressRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ProgressRecordService {

    private final ProgressRecordRepository progressRecordRepository;
    private final MemberRepository memberRepository;

    public ProgressRecordService(ProgressRecordRepository progressRecordRepository,
                                 MemberRepository memberRepository) {
        this.progressRecordRepository = progressRecordRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public List<ProgressRecordResponse> getAll(String role, String email) {
        if ("ADHERENT".equals(role)) {
            UUID memberId = memberRepository.findByEmailIgnoreCase(email)
                    .map(m -> m.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MEMBER_NOT_FOUND", "Member not found."));
            return progressRecordRepository.findByMemberIdOrderByMeasurementDateDesc(memberId)
                    .stream().map(ProgressRecordResponse::from).toList();
        }
        return progressRecordRepository.findAllByOrderByMeasurementDateDesc()
                .stream().map(ProgressRecordResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ProgressRecordResponse> getByMemberId(UUID memberId, String role, String email) {
        if ("ADHERENT".equals(role)) {
            UUID ownMemberId = memberRepository.findByEmailIgnoreCase(email)
                    .map(m -> m.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MEMBER_NOT_FOUND", "Member not found."));
            if (!ownMemberId.equals(memberId)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Access denied.");
            }
        }
        return progressRecordRepository.findByMemberIdOrderByMeasurementDateDesc(memberId)
                .stream().map(ProgressRecordResponse::from).toList();
    }

    @Transactional
    public ProgressRecordResponse create(CreateProgressRecordRequest request, String role, String email) {
        UUID resolvedMemberId;
        if ("ADHERENT".equals(role)) {
            resolvedMemberId = memberRepository.findByEmailIgnoreCase(email)
                    .map(m -> m.getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MEMBER_NOT_FOUND", "Member not found."));
            if (request.memberId() != null && !resolvedMemberId.equals(request.memberId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Access denied.");
            }
        } else {
            resolvedMemberId = request.memberId();
            if (resolvedMemberId == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "MEMBER_ID_REQUIRED", "Member id is required.");
            }
        }
        memberRepository.findById(resolvedMemberId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MEMBER_NOT_FOUND", "Member not found."));

        ProgressRecord record = new ProgressRecord();
        record.setMemberId(resolvedMemberId);
        record.setMeasurementDate(request.measurementDate() != null ? request.measurementDate() : Instant.now());
        record.setWeight(request.weight());
        record.setHeight(request.height());
        record.setBodyFatPercentage(request.bodyFatPercentage());
        record.setWaistCircumference(request.waistCircumference());
        record.setNotes(request.notes());

        return ProgressRecordResponse.from(progressRecordRepository.save(record));
    }
}