package com.asquare.statiox.service.impl;

import com.asquare.statiox.dto.response.ReportResponse;
import com.asquare.statiox.repository.StationeryRequestRepository;
import com.asquare.statiox.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final StationeryRequestRepository requestRepository;

    @Override
    public ReportResponse getCostReport() {
        List<Object[]> rows = requestRepository.findItemCostSummary();
        BigDecimal grandTotal = requestRepository.findTotalApprovedCost();
        if (grandTotal == null) grandTotal = BigDecimal.ZERO;

        final BigDecimal total = grandTotal;
        List<ReportResponse.ItemCostSummary> summaries = rows.stream().map(row -> {
            String itemName = (String) row[0];
            BigDecimal itemCost = (BigDecimal) row[1];
            Long qty = ((Number) row[2]).longValue();
            double pct = total.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                    : itemCost.divide(total, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue();
            return ReportResponse.ItemCostSummary.builder()
                    .itemName(itemName)
                    .totalCost(itemCost)
                    .totalQuantity(qty)
                    .costPercentage(Math.round(pct * 100.0) / 100.0)
                    .build();
        }).toList();

        return ReportResponse.builder()
                .grandTotalCost(total)
                .itemSummaries(summaries)
                .build();
    }
}
