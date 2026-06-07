package com.asquare.statiox.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReportResponse {
    private BigDecimal grandTotalCost;
    private List<ItemCostSummary> itemSummaries;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ItemCostSummary {
        private String itemName;
        private BigDecimal totalCost;
        private Long totalQuantity;
        private Double costPercentage;
    }
}
