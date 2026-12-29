package com.acadine.education.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.sms.provider", havingValue = "msg91")
public class Msg91SmsProvider implements SmsProvider {

    private final RestClient restClient = RestClient.builder().build();

    @Value("${app.sms.msg91.auth-key:}")
    private String authKey;

    @Value("${app.sms.msg91.sender-id:}")
    private String senderId;

    @Value("${app.sms.msg91.route:4}")
    private String route;

    @Override
    public void sendSms(String mobile, String message) {
        if (authKey == null || authKey.isBlank()) {
            log.warn("MSG91_AUTH_KEY is not set — skipping SMS to {}", mobile);
            return;
        }
        if (senderId == null || senderId.isBlank()) {
            log.warn("MSG91_SENDER_ID is not set — skipping SMS to {}", mobile);
            return;
        }

        String normalizedMobile = normalizeMobile(mobile);

        String uri = UriComponentsBuilder
            .fromUriString("https://api.msg91.com/api/sendhttp.php")
            .queryParam("authkey", authKey)
            .queryParam("mobiles", normalizedMobile)
            .queryParam("message", message)
            .queryParam("sender", senderId)
            .queryParam("route", route)
            .queryParam("country", "91")
            .build()
            .encode()
            .toUriString();

        try {
            String response = restClient.get()
                .uri(uri)
                .retrieve()
                .body(String.class);
            log.info("SMS sent via MSG91 to {} (response={})", normalizedMobile, response);
        } catch (Exception e) {
            // Never fail the calling business flow (attendance/results) because SMS delivery failed.
            log.warn("Failed to send SMS via MSG91 to {}: {}", normalizedMobile, e.getMessage());
        }
    }

    static String normalizeMobile(String mobile) {
        String digits = mobile.replaceAll("\\D", "");
        if (digits.length() == 10) {
            return "91" + digits;
        }
        if (digits.startsWith("91") && digits.length() == 12) {
            return digits;
        }
        if (digits.startsWith("0") && digits.length() == 11) {
            return "91" + digits.substring(1);
        }
        return digits;
    }
}
