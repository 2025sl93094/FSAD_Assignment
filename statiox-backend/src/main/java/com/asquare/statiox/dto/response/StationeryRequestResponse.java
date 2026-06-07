package com.asquare.statiox.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StationeryRequestResponse {
    private Long id;
    private String requesterName;
    private String requesterEmail;
    private String superiorEmail;
    private String status;
    private LocalDate requiredFromDate;
    private LocalDate requiredToDate;
    private BigDecimal totalCost;
    private String remarks;
    private String actionedBy;
    private LocalDateTime actionedAt;
    private LocalDateTime createdAt;
    private List<RequestItemResponse> items;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RequestItemResponse {
        private Long itemId;
        private String itemName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
    }
}
