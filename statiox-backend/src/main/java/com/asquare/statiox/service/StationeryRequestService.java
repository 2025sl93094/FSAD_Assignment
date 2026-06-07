package com.asquare.statiox.service;

import com.asquare.statiox.dto.request.StationeryRequestDto;
import com.asquare.statiox.dto.response.StationeryRequestResponse;

import java.util.List;

public interface StationeryRequestService {
    StationeryRequestResponse create(String requesterEmail, StationeryRequestDto dto);
    List<StationeryRequestResponse> getMyRequests(String requesterEmail);
    StationeryRequestResponse getById(Long id, String requesterEmail);
    void withdraw(Long id, String requesterEmail);
    void requestCancellation(Long id, String requesterEmail);

    // Manager actions
    List<StationeryRequestResponse> getPendingForApprover(String approverEmail);
    StationeryRequestResponse approve(Long id, String approverEmail, String remarks);
    StationeryRequestResponse reject(Long id, String approverEmail, String remarks);
    StationeryRequestResponse approveCancellation(Long id, String approverEmail, String remarks);
}
