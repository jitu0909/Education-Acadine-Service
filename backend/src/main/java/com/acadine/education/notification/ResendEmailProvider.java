package com.acadine.education.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.email.provider", havingValue = "resend")
public class ResendEmailProvider implements EmailProvider {

    private final RestClient restClient;

    @Value("${app.email.resend.api-key:}")
    private String apiKey;

    @Value("${app.email.from:}")
    private String from;

    public ResendEmailProvider() {
        this.restClient = RestClient.builder()
            .baseUrl("https://api.resend.com")
            .build();
    }

    @Override
    public void sendEmail(String to, String subject, String textBody) {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("RESEND_API_KEY is not set — skipping email to {}", to);
            return;
        }
        if (from == null || from.isBlank()) {
            log.warn("EMAIL_FROM is not set — skipping email to {}", to);
            return;
        }

        try {
            restClient.post()
                .uri("/emails")
                .header("Authorization", "Bearer " + apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of(
                    "from", from,
                    "to", List.of(to),
                    "subject", subject,
                    "text", textBody
                ))
                .retrieve()
                .toBodilessEntity();
            log.info("Email sent via Resend to {}", to);
        } catch (Exception e) {
            log.warn("Failed to send email via Resend to {}: {}", to, e.getMessage());
        }
    }
}
