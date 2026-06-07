package com.asquare.statiox.controller;

import com.asquare.statiox.dto.response.ReportResponse;
import com.asquare.statiox.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('MANAGER')")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/cost")
    public ResponseEntity<ReportResponse> getCostReport() {
        return ResponseEntity.ok(reportService.getCostReport());
    }
}
