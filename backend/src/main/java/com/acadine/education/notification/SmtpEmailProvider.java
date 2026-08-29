package com.acadine.education.notification;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.email.provider", havingValue = "smtp")
public class SmtpEmailProvider implements EmailProvider {

    private final JavaMailSender mailSender;

    @Value("${app.email.from:}")
    private String from;

    @Override
    public void sendEmail(String to, String subject, String textBody) {
        sendMime(to, subject, textBody, false);
    }

    @Override
    public void sendHtmlEmail(String to, String subject, String htmlBody, String textFallback) {
        sendMime(to, subject, htmlBody, true);
    }

    private void sendMime(String to, String subject, String body, boolean html) {
        if (from == null || from.isBlank()) {
            log.warn("EMAIL_FROM is not set — skipping email to {}", to);
            return;
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, false, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, html);
            mailSender.send(mimeMessage);
            log.info("Email sent via SMTP to {}", to);
        } catch (Exception e) {
            log.warn("Failed to send email via SMTP to {}: {}", to, e.getMessage());
            throw new IllegalStateException("Failed to send email", e);
        }
    }
}
