package com.acadine.education.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

/**
 * Sends SMS through your institute's own phone/gateway URL (no MSG91 API).
 * Example: Android "SMS Gateway" app on institute phone exposing HTTP POST.
 */
@Slf4j
@Component
@ConditionalOnProperty(name = "app.sms.provider", havingValue = "http")
public class HttpSmsGatewayProvider implements SmsProvider {

    private final RestClient restClient = RestClient.create();

    @Value("${app.sms.gateway-url:}")
    private String gatewayUrl;

    @Value("${app.sms.gateway-api-key:}")
    private String gatewayApiKey;

    @Override
    public void sendSms(String mobile, String message) {
        if (gatewayUrl == null || gatewayUrl.isBlank()) {
            log.warn("SMS_GATEWAY_URL is not set — skipping SMS to {}", mobile);
            return;
        }

        String normalized = normalizeIndianMobile(mobile);
        try {
            RestClient.RequestBodySpec spec = restClient.post()
                .uri(gatewayUrl)
                .contentType(MediaType.APPLICATION_JSON);
            if (gatewayApiKey != null && !gatewayApiKey.isBlank()) {
                spec = spec.header("Authorization", "Bearer " + gatewayApiKey);
            }
            spec.body(Map.of("mobile", normalized, "message", message))
                .retrieve()
                .toBodilessEntity();
            log.info("SMS sent via institute gateway to {}", normalized);
        } catch (Exception e) {
            // Never fail attendance/result flows when the institute gateway is down.
            log.warn("Failed to send SMS via gateway to {}: {}", normalized, e.getMessage());
        }
    }

    private String normalizeIndianMobile(String mobile) {
        String digits = mobile.replaceAll("\\D", "");
        if (digits.length() == 10) {
            return "91" + digits;
        }
        return digits;
    }
}
