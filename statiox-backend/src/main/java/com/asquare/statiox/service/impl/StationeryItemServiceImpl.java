package com.asquare.statiox.service.impl;

import com.asquare.statiox.dto.request.StationeryItemRequest;
import com.asquare.statiox.dto.response.StationeryItemResponse;
import com.asquare.statiox.entity.StationeryItem;
import com.asquare.statiox.exception.ResourceNotFoundException;
import com.asquare.statiox.repository.StationeryItemRepository;
import com.asquare.statiox.service.StationeryItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StationeryItemServiceImpl implements StationeryItemService {

    private final StationeryItemRepository itemRepository;

    @Override
    public List<StationeryItemResponse> getAllAvailable() {
        return itemRepository.findByActiveTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public StationeryItemResponse getById(Long id) {
        return toResponse(findActive(id));
    }

    @Override
    @Transactional
    public StationeryItemResponse create(StationeryItemRequest request) {
        StationeryItem item = StationeryItem.builder()
                .name(request.getName())
                .description(request.getDescription())
                .quantityInStock(request.getQuantityInStock())
                .unitPrice(request.getUnitPrice())
                .build();
        return toResponse(itemRepository.save(item));
    }

    @Override
    @Transactional
    public StationeryItemResponse update(Long id, StationeryItemRequest request) {
        StationeryItem item = findActive(id);
        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setQuantityInStock(request.getQuantityInStock());
        item.setUnitPrice(request.getUnitPrice());
        return toResponse(itemRepository.save(item));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        StationeryItem item = findActive(id);
        item.setActive(false);
        itemRepository.save(item);
    }

    private StationeryItem findActive(Long id) {
        return itemRepository.findById(id)
                .filter(StationeryItem::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Stationery item not found: " + id));
    }

    private StationeryItemResponse toResponse(StationeryItem item) {
        return StationeryItemResponse.builder()
                .id(item.getId())
                .name(item.getName())
                .description(item.getDescription())
                .quantityInStock(item.getQuantityInStock())
                .unitPrice(item.getUnitPrice())
                .build();
    }
}
