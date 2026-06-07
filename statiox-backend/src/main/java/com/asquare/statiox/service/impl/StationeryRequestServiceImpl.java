package com.asquare.statiox.service.impl;

import com.asquare.statiox.dto.request.StationeryRequestDto;
import com.asquare.statiox.dto.response.StationeryRequestResponse;
import com.asquare.statiox.entity.*;
import com.asquare.statiox.enums.RequestStatus;
import com.asquare.statiox.exception.BadRequestException;
import com.asquare.statiox.exception.ForbiddenException;
import com.asquare.statiox.exception.ResourceNotFoundException;
import com.asquare.statiox.repository.StationeryItemRepository;
import com.asquare.statiox.repository.StationeryRequestRepository;
import com.asquare.statiox.repository.UserRepository;
import com.asquare.statiox.service.EmailService;
import com.asquare.statiox.service.StationeryRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StationeryRequestServiceImpl implements StationeryRequestService {

    private final StationeryRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final StationeryItemRepository itemRepository;
    private final EmailService emailService;

    @Override
    @Transactional
    public StationeryRequestResponse create(String requesterEmail, StationeryRequestDto dto) {
        User requester = findUser(requesterEmail);
        BigDecimal maxAllowed = requester.getRole().getMaxPurchaseValue();

        StationeryRequest request = StationeryRequest.builder()
                .requester(requester)
                .superiorEmail(dto.getSuperiorEmail())
                .status(RequestStatus.PENDING)
                .requiredFromDate(dto.getRequiredFromDate())
                .requiredToDate(dto.getRequiredToDate())
                .remarks(dto.getRemarks())
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (StationeryRequestDto.RequestItemDto itemDto : dto.getItems()) {
            StationeryItem item = itemRepository.findById(itemDto.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Item not found: " + itemDto.getItemId()));
            if (!item.isActive()) throw new BadRequestException("Item not available: " + item.getName());

            BigDecimal line = item.getUnitPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity()));
            total = total.add(line);

            RequestItem ri = RequestItem.builder()
                    .stationeryRequest(request)
                    .stationeryItem(item)
                    .quantity(itemDto.getQuantity())
                    .unitPrice(item.getUnitPrice())
                    .lineTotal(line)
                    .build();
            request.getItems().add(ri);
        }

        if (total.compareTo(maxAllowed) > 0) {
            throw new BadRequestException(String.format(
                    "Total cost %.2f exceeds your maximum allowed purchase value of %.2f", total, maxAllowed));
        }
        request.setTotalCost(total);
        StationeryRequest saved = requestRepository.save(request);

        emailService.sendRequestSubmitted(requester.getEmail(), dto.getSuperiorEmail(),
                saved.getId(), requester.getFullName());

        return toResponse(saved);
    }

    @Override
    public List<StationeryRequestResponse> getMyRequests(String requesterEmail) {
        User requester = findUser(requesterEmail);
        return requestRepository.findByRequester(requester).stream()
                .map(this::toResponse).toList();
    }

    @Override
    public StationeryRequestResponse getById(Long id, String requesterEmail) {
        StationeryRequest request = findRequest(id);
        User caller = findUser(requesterEmail);
        // Requester or their superior can view
        if (!request.getRequester().getId().equals(caller.getId())
                && !request.getSuperiorEmail().equalsIgnoreCase(caller.getEmail())) {
            throw new ForbiddenException("Access denied to request #" + id);
        }
        return toResponse(request);
    }

    @Override
    @Transactional
    public void withdraw(Long id, String requesterEmail) {
        StationeryRequest request = findRequest(id);
        assertOwner(request, requesterEmail);
        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Only PENDING requests can be withdrawn");
        }
        request.setStatus(RequestStatus.WITHDRAWN);
        requestRepository.save(request);
    }

    @Override
    @Transactional
    public void requestCancellation(Long id, String requesterEmail) {
        StationeryRequest request = findRequest(id);
        assertOwner(request, requesterEmail);
        if (request.getStatus() != RequestStatus.APPROVED) {
            throw new BadRequestException("Only APPROVED requests can be cancelled");
        }
        request.setStatus(RequestStatus.CANCELLATION_PENDING);
        requestRepository.save(request);
        // Notify superior
        emailService.sendRequestSubmitted(request.getRequester().getEmail(),
                request.getSuperiorEmail(), id, request.getRequester().getFullName());
    }

    @Override
    public List<StationeryRequestResponse> getPendingForApprover(String approverEmail) {
        return requestRepository.findBySuperiorEmailAndStatusIn(approverEmail,
                        List.of(RequestStatus.PENDING, RequestStatus.CANCELLATION_PENDING))
                .stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public StationeryRequestResponse approve(Long id, String approverEmail, String remarks) {
        StationeryRequest request = findRequest(id);
        assertApprover(request, approverEmail);
        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Request is not in PENDING state");
        }
        request.setStatus(RequestStatus.APPROVED);
        request.setRemarks(remarks);
        request.setActionedBy(findUser(approverEmail));
        request.setActionedAt(LocalDateTime.now());
        StationeryRequest saved = requestRepository.save(request);

        emailService.sendRequestApproved(request.getRequester().getEmail(),
                request.getSuperiorEmail(), id, request.getRequester().getFullName());

        return toResponse(saved);
    }

    @Override
    @Transactional
    public StationeryRequestResponse reject(Long id, String approverEmail, String remarks) {
        StationeryRequest request = findRequest(id);
        assertApprover(request, approverEmail);
        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Request is not in PENDING state");
        }
        request.setStatus(RequestStatus.REJECTED);
        request.setRemarks(remarks);
        request.setActionedBy(findUser(approverEmail));
        request.setActionedAt(LocalDateTime.now());
        StationeryRequest saved = requestRepository.save(request);

        emailService.sendRequestRejected(request.getRequester().getEmail(),
                request.getSuperiorEmail(), id, request.getRequester().getFullName(), remarks);

        return toResponse(saved);
    }

    @Override
    @Transactional
    public StationeryRequestResponse approveCancellation(Long id, String approverEmail, String remarks) {
        StationeryRequest request = findRequest(id);
        assertApprover(request, approverEmail);
        if (request.getStatus() != RequestStatus.CANCELLATION_PENDING) {
            throw new BadRequestException("Request is not awaiting cancellation approval");
        }
        request.setStatus(RequestStatus.CANCELLED);
        request.setRemarks(remarks);
        request.setActionedBy(findUser(approverEmail));
        request.setActionedAt(LocalDateTime.now());
        StationeryRequest saved = requestRepository.save(request);

        emailService.sendCancellationApproved(request.getRequester().getEmail(),
                request.getSuperiorEmail(), id, request.getRequester().getFullName());

        return toResponse(saved);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private StationeryRequest findRequest(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found: " + id));
    }

    private void assertOwner(StationeryRequest request, String email) {
        if (!request.getRequester().getEmail().equalsIgnoreCase(email)) {
            throw new ForbiddenException("You do not own this request");
        }
    }

    private void assertApprover(StationeryRequest request, String email) {
        if (!request.getSuperiorEmail().equalsIgnoreCase(email)) {
            throw new ForbiddenException("You are not the designated approver for this request");
        }
    }

    private StationeryRequestResponse toResponse(StationeryRequest req) {
        List<StationeryRequestResponse.RequestItemResponse> items = req.getItems().stream()
                .map(ri -> StationeryRequestResponse.RequestItemResponse.builder()
                        .itemId(ri.getStationeryItem().getId())
                        .itemName(ri.getStationeryItem().getName())
                        .quantity(ri.getQuantity())
                        .unitPrice(ri.getUnitPrice())
                        .lineTotal(ri.getLineTotal())
                        .build())
                .toList();

        return StationeryRequestResponse.builder()
                .id(req.getId())
                .requesterName(req.getRequester().getFullName())
                .requesterEmail(req.getRequester().getEmail())
                .superiorEmail(req.getSuperiorEmail())
                .status(req.getStatus().name())
                .requiredFromDate(req.getRequiredFromDate())
                .requiredToDate(req.getRequiredToDate())
                .totalCost(req.getTotalCost())
                .remarks(req.getRemarks())
                .actionedBy(req.getActionedBy() != null ? req.getActionedBy().getFullName() : null)
                .actionedAt(req.getActionedAt())
                .createdAt(req.getCreatedAt())
                .items(items)
                .build();
    }
}
