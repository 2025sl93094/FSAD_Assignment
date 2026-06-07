package com.asquare.statiox.controller;

import com.asquare.statiox.dto.request.StationeryItemRequest;
import com.asquare.statiox.dto.response.ApiResponse;
import com.asquare.statiox.dto.response.StationeryItemResponse;
import com.asquare.statiox.service.StationeryItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class StationeryItemController {

    private final StationeryItemService itemService;

    /** All authenticated users can browse available items */
    @GetMapping
    public ResponseEntity<List<StationeryItemResponse>> getAll() {
        return ResponseEntity.ok(itemService.getAllAvailable());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StationeryItemResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.getById(id));
    }

    /** MANAGER only — add a new stationery item */
    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<StationeryItemResponse> create(@Valid @RequestBody StationeryItemRequest request) {
        return ResponseEntity.status(201).body(itemService.create(request));
    }

    /** MANAGER only — update an existing item */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<StationeryItemResponse> update(@PathVariable Long id,
                                                          @Valid @RequestBody StationeryItemRequest request) {
        return ResponseEntity.ok(itemService.update(id, request));
    }

    /** MANAGER only — soft-delete (deactivate) an item */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id) {
        itemService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Item deactivated successfully"));
    }
}
