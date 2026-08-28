package com.acadine.education.notification;

public interface EmailProvider {
    void sendEmail(String to, String subject, String textBody);
}
