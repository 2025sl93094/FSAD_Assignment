package com.asquare.statiox.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/help")
public class HelpController {

    @GetMapping
    public ResponseEntity<Map<String, Object>> getHelp() {
        Map<String, String> features = new LinkedHashMap<>();
        features.put("register",          "POST /api/auth/register — Create your account");
        features.put("login",             "POST /api/auth/login — Get your JWT token");
        features.put("changePassword",    "PUT /api/auth/change-password — Update your password");
        features.put("profile",           "GET /api/auth/profile — View your profile & eligibility");
        features.put("availableItems",    "GET /api/items — Browse available stationery items");
        features.put("submitRequest",     "POST /api/requests — Submit a new stationery request");
        features.put("myRequests",        "GET /api/requests/my — View all your requests");
        features.put("withdrawRequest",   "PATCH /api/requests/{id}/withdraw — Withdraw a pending request");
        features.put("cancelRequest",     "PATCH /api/requests/{id}/request-cancellation — Request cancellation of an approved request");
        features.put("pendingApproval",   "GET /api/requests/pending-approval — (Approver) Requests awaiting your action");
        features.put("approveRequest",    "PATCH /api/requests/{id}/approve — (Approver) Approve a request");
        features.put("rejectRequest",     "PATCH /api/requests/{id}/reject — (Approver) Reject a request");
        features.put("costReport",        "GET /api/reports/cost — (Manager) Cost breakdown report");

        Map<String, String> roles = new LinkedHashMap<>();
        roles.put("LECTURER",           "Entry-level faculty — lowest purchase limit");
        roles.put("PROFESSOR",          "Senior faculty");
        roles.put("HEAD_OF_DEPARTMENT", "HoD");
        roles.put("DEAN",               "Dean of faculty");
        roles.put("PRINCIPAL",          "Principal");
        roles.put("MANAGER",            "System administrator with reporting access");

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("system",   "StatioX — Stationery Management System");
        body.put("features", features);
        body.put("roles",    roles);

        return ResponseEntity.ok(body);
    }
}
