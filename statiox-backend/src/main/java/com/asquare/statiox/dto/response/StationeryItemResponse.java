package com.asquare.statiox.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StationeryItemResponse {
    private Long id;
    private String name;
    private String description;
    private Integer quantityInStock;
    private BigDecimal unitPrice;
}
