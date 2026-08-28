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

    /** When using Resend onboarding@resend.dev, deliver all mail here until domain is verified. */
    @Value("${app.email.sandbox-redirect-to:}")
    private String sandboxRedirectTo;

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

        ResolvedDelivery delivery = resolveSandboxDelivery(to, subject, textBody);

        try {
            restClient.post()
                .uri("/emails")
                .header("Authorization", "Bearer " + apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of(
                    "from", from,
                    "to", List.of(delivery.to()),
                    "subject", delivery.subject(),
                    "text", delivery.body()
                ))
                .retrieve()
                .toBodilessEntity();
            log.info("Email sent via Resend to {}{}",
                delivery.to(),
                delivery.redirected() ? " (sandbox redirect from " + to + ")" : "");
        } catch (Exception e) {
            log.warn("Failed to send email via Resend to {}: {}", delivery.to(), e.getMessage());
        }
    }

    private ResolvedDelivery resolveSandboxDelivery(String to, String subject, String textBody) {
        if (!usesResendSandboxSender() || sandboxRedirectTo == null || sandboxRedirectTo.isBlank()) {
            return new ResolvedDelivery(to, subject, textBody, false);
        }
        if (to.equalsIgnoreCase(sandboxRedirectTo.trim())) {
            return new ResolvedDelivery(to, subject, textBody, false);
        }

        log.info("Resend sandbox: redirecting parent email from {} to {}", to, sandboxRedirectTo);
        String sandboxSubject = subject + " [intended for: " + to + "]";
        String sandboxBody = textBody + "\n\n---\nSandbox mode: this message was sent to "
            + sandboxRedirectTo + " instead of " + to
            + ". Verify a domain on Resend to email parents directly.";
        return new ResolvedDelivery(sandboxRedirectTo.trim(), sandboxSubject, sandboxBody, true);
    }

    private boolean usesResendSandboxSender() {
        return from != null && from.contains("onboarding@resend.dev");
    }

    private record ResolvedDelivery(String to, String subject, String body, boolean redirected) {}
}
