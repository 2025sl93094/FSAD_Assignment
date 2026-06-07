package com.asquare.statiox.service;

import com.asquare.statiox.dto.request.StationeryItemRequest;
import com.asquare.statiox.dto.response.StationeryItemResponse;

import java.util.List;

public interface StationeryItemService {
    List<StationeryItemResponse> getAllAvailable();
    StationeryItemResponse getById(Long id);
    StationeryItemResponse create(StationeryItemRequest request);
    StationeryItemResponse update(Long id, StationeryItemRequest request);
    void delete(Long id);
}
