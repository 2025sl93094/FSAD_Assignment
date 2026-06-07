package com.asquare.statiox.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class StationeryItemRequest {

    @NotBlank
    @Size(max = 150)
    private String name;

    @Size(max = 255)
    private String description;

    @NotNull
    @Min(0)
    private Integer quantityInStock;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal unitPrice;
}
