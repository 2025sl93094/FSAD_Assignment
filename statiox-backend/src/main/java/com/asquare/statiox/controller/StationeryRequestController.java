package com.asquare.statiox.controller;

import com.asquare.statiox.dto.request.ActionRequestDto;
import com.asquare.statiox.dto.request.StationeryRequestDto;
import com.asquare.statiox.dto.response.ApiResponse;
import com.asquare.statiox.dto.response.StationeryRequestResponse;
import com.asquare.statiox.service.StationeryRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class StationeryRequestController {

    private final StationeryRequestService requestService;

    /** Submit a new stationery request */
    @PostMapping
    public ResponseEntity<StationeryRequestResponse> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody StationeryRequestDto dto) {
        return ResponseEntity.status(201).body(requestService.create(userDetails.getUsername(), dto));
    }

    /** Get all my own requests */
    @GetMapping("/my")
    public ResponseEntity<List<StationeryRequestResponse>> getMyRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.getMyRequests(userDetails.getUsername()));
    }

    /** Get single request by id */
    @GetMapping("/{id}")
    public ResponseEntity<StationeryRequestResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.getById(id, userDetails.getUsername()));
    }

    /** Withdraw a PENDING request (no approval needed) */
    @PatchMapping("/{id}/withdraw")
    public ResponseEntity<ApiResponse> withdraw(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        requestService.withdraw(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Request withdrawn successfully"));
    }

    /** Request cancellation of an APPROVED request (needs superior approval) */
    @PatchMapping("/{id}/request-cancellation")
    public ResponseEntity<ApiResponse> requestCancellation(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        requestService.requestCancellation(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Cancellation request submitted to your superior"));
    }

    // ── Manager / Approver endpoints ──────────────────────────────────────────

    /** Get all requests pending my approval */
    @GetMapping("/pending-approval")
    public ResponseEntity<List<StationeryRequestResponse>> getPendingForApproval(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(requestService.getPendingForApprover(userDetails.getUsername()));
    }

    /** Approve a PENDING request */
    @PatchMapping("/{id}/approve")
    public ResponseEntity<StationeryRequestResponse> approve(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) ActionRequestDto dto) {
        String remarks = dto != null ? dto.getRemarks() : null;
        return ResponseEntity.ok(requestService.approve(id, userDetails.getUsername(), remarks));
    }

    /** Reject a PENDING request */
    @PatchMapping("/{id}/reject")
    public ResponseEntity<StationeryRequestResponse> reject(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) ActionRequestDto dto) {
        String remarks = dto != null ? dto.getRemarks() : null;
        return ResponseEntity.ok(requestService.reject(id, userDetails.getUsername(), remarks));
    }

    /** Approve a CANCELLATION_PENDING request */
    @PatchMapping("/{id}/approve-cancellation")
    public ResponseEntity<StationeryRequestResponse> approveCancellation(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) ActionRequestDto dto) {
        String remarks = dto != null ? dto.getRemarks() : null;
        return ResponseEntity.ok(requestService.approveCancellation(id, userDetails.getUsername(), remarks));
    }
}
