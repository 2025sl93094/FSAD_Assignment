package com.asquare.statiox.service.impl;

import com.asquare.statiox.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String from;

    @Override
    @Async
    public void sendRequestSubmitted(String to, String superiorEmail, Long requestId, String requesterName) {
        String subject = "Stationery Request #" + requestId + " Submitted";
        String body = String.format("""
                Dear %s,

                Your stationery request #%d has been submitted and is awaiting approval.
                Your superior (%s) has been notified.

                Regards,
                StatioX System
                """, requesterName, requestId, superiorEmail);
        send(to, subject, body);
        send(superiorEmail, "Action Required: Stationery Request #" + requestId,
                "A stationery request #" + requestId + " from " + requesterName + " requires your approval.");
    }

    @Override
    @Async
    public void sendRequestApproved(String to, String superiorEmail, Long requestId, String requesterName) {
        String subject = "Stationery Request #" + requestId + " Approved";
        String body = String.format("Dear %s,%n%nYour stationery request #%d has been APPROVED.%n%nRegards,%nStatioX System",
                requesterName, requestId);
        send(to, subject, body);
        send(superiorEmail, subject, "Stationery request #" + requestId + " of " + requesterName + " has been approved.");
    }

    @Override
    @Async
    public void sendRequestRejected(String to, String superiorEmail, Long requestId, String requesterName, String remarks) {
        String subject = "Stationery Request #" + requestId + " Rejected";
        String body = String.format("Dear %s,%n%nYour stationery request #%d has been REJECTED.%nRemarks: %s%n%nRegards,%nStatioX System",
                requesterName, requestId, remarks);
        send(to, subject, body);
        send(superiorEmail, subject, "Stationery request #" + requestId + " of " + requesterName + " has been rejected.");
    }

    @Override
    @Async
    public void sendPasswordChanged(String to, String name) {
        send(to, "Password Changed - StatioX",
                "Dear " + name + ",%n%nYour StatioX password has been changed successfully.%n%nIf this wasn't you, contact your administrator immediately.");
    }

    @Override
    @Async
    public void sendCancellationApproved(String to, String superiorEmail, Long requestId, String requesterName) {
        String subject = "Stationery Request #" + requestId + " Cancellation Approved";
        String body = String.format("Dear %s,%n%nYour cancellation request for stationery request #%d has been approved.%n%nRegards,%nStatioX System",
                requesterName, requestId);
        send(to, subject, body);
        send(superiorEmail, subject, "Cancellation of stationery request #" + requestId + " for " + requesterName + " has been approved.");
    }

    private void send(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
