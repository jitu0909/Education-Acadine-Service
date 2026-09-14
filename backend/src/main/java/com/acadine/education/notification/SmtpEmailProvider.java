package com.acadine.education.notification;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnExpression("'${app.email.provider:log}'.equalsIgnoreCase('smtp')")
public class SmtpEmailProvider implements EmailProvider {

    private final JavaMailSender mailSender;

    @Value("${app.email.from:}")
    private String from;

    @Value("${app.email.from-name:Edvexa}")
    private String fromName;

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
            InternetAddress fromAddress = EmailFromFormatter.createFromAddress(from, fromName);
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, html, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, html);
            normalizeFromHeaders(mimeMessage, fromAddress);
            mailSender.send(mimeMessage);
            log.info("Email sent via SMTP to {} from {}", to, fromAddress);
        } catch (Exception e) {
            log.warn("Failed to send email via SMTP to {}: {}", to, e.getMessage());
            throw new IllegalStateException("Failed to send email", e);
        }
    }

    /** Gmail can show both account name and display name if Sender duplicates From. */
    private static void normalizeFromHeaders(MimeMessage mimeMessage, InternetAddress fromAddress)
            throws Exception {
        mimeMessage.saveChanges();
        mimeMessage.removeHeader("Sender");
        mimeMessage.setFrom(fromAddress);
        mimeMessage.setReplyTo(new InternetAddress[] { fromAddress });
    }
}
