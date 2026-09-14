package com.acadine.education.notification;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;

import jakarta.mail.internet.InternetAddress;
import java.util.Properties;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

/**
 * Live SMTP smoke test — sends branded EDVEXA samples to TEST_EMAIL_TO.
 * Run: scripts/test-email-smtp.ps1
 */
@EnabledIfEnvironmentVariable(named = "SMTP_PASSWORD", matches = ".+")
class EmailSmokeTest {

    @Test
    void sendsBrandedEdvexaEmails() {
        JavaMailSenderImpl mailSender = createMailSender();
        String from = requiredEnv("EMAIL_FROM");
        String to = env("TEST_EMAIL_TO", "jitdevasi8@gmail.com");
        String institute = "HD Vision Demo Institute";

        assertDoesNotThrow(() -> sendHtml(
            mailSender, from, to,
            "EDVEXA · Attendance Update — Test Student",
            NotificationEmailTemplates.absentHtml(
                "Test Student", institute, "09:00-11:00", "14 Sep 2026", "Physics"),
            NotificationEmailTemplates.absentText(
                "Test Student", institute, "09:00-11:00", "14 Sep 2026", "Physics")));

        assertDoesNotThrow(() -> sendHtml(
            mailSender, from, to,
            "EDVEXA · Test Result — Unit Test 1",
            NotificationEmailTemplates.examResultHtml(
                "Test",
                "Unit Test 1 (Physics)",
                "42/50",
                "https://edvexa.vercel.app/public-report/smoke-test-token",
                institute),
            NotificationEmailTemplates.examResultText(
                "Test",
                "Unit Test 1 (Physics)",
                "42/50",
                "https://edvexa.vercel.app/public-report/smoke-test-token",
                institute)));

        assertDoesNotThrow(() -> sendHtml(
            mailSender, from, to,
            "EDVEXA · Reset your password",
            NotificationEmailTemplates.passwordResetHtml(
                to, "https://edvexa.vercel.app/reset-password?token=smoke-test"),
            NotificationEmailTemplates.passwordResetText(
                to, "https://edvexa.vercel.app/reset-password?token=smoke-test")));
    }

    private static void sendHtml(
            JavaMailSenderImpl mailSender,
            String from,
            String to,
            String subject,
            String html,
            String text) throws Exception {
        InternetAddress fromAddress = EmailFromFormatter.createFromAddress(from, env("EMAIL_FROM_NAME", "Edvexa"));
        var message = mailSender.createMimeMessage();
        var helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromAddress);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(text, html);
        message.saveChanges();
        message.removeHeader("Sender");
        message.setFrom(fromAddress);
        mailSender.send(message);
    }

    private static JavaMailSenderImpl createMailSender() {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(requiredEnv("SMTP_HOST"));
        sender.setPort(Integer.parseInt(env("SMTP_PORT", "587")));
        sender.setUsername(requiredEnv("SMTP_USERNAME"));
        sender.setPassword(requiredEnv("SMTP_PASSWORD"));

        Properties props = sender.getJavaMailProperties();
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.connectiontimeout", "15000");
        props.put("mail.smtp.timeout", "15000");
        String fromEmail = env("EMAIL_FROM", "");
        if (!fromEmail.isBlank()) {
            props.put("mail.smtp.from", EmailFromFormatter.parseBareEmail(fromEmail));
        }
        return sender;
    }

    private static String requiredEnv(String name) {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Missing environment variable: " + name);
        }
        return value.trim();
    }

    private static String env(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value.trim();
    }
}
