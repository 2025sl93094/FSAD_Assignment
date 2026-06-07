package com.asquare.statiox.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class StationeryRequestDto {

    @NotBlank
    @Email
    private String superiorEmail;

    @NotNull
    private LocalDate requiredFromDate;

    @NotNull
    private LocalDate requiredToDate;

    private String remarks;

    @NotEmpty
    @Valid
    private List<RequestItemDto> items;

    @Data
    public static class RequestItemDto {
        @NotNull
        private Long itemId;

        @NotNull
        @Min(1)
        private Integer quantity;
    }
}
