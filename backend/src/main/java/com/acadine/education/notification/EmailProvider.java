package com.acadine.education.notification;

public interface EmailProvider {
    void sendEmail(String to, String subject, String textBody);

    default void sendHtmlEmail(String to, String subject, String htmlBody, String textFallback) {
        sendEmail(to, subject, textFallback);
    }
}
