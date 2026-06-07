package com.asquare.statiox.service;

public interface EmailService {
    void sendRequestSubmitted(String to, String superiorEmail, Long requestId, String requesterName);
    void sendRequestApproved(String to, String superiorEmail, Long requestId, String requesterName);
    void sendRequestRejected(String to, String superiorEmail, Long requestId, String requesterName, String remarks);
    void sendPasswordChanged(String to, String name);
    void sendCancellationApproved(String to, String superiorEmail, Long requestId, String requesterName);
}
