package com.acadine.education.notification;

import jakarta.mail.internet.InternetAddress;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;

public final class EmailFromFormatter {

    private EmailFromFormatter() {}

    public static String displayName(String configuredName) {
        if (configuredName == null || configuredName.isBlank()) {
            return "Edvexa";
        }
        String name = configuredName.trim();
        if (name.contains("@")) {
            return "Edvexa";
        }
        return name;
    }

    public static String parseBareEmail(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }
        String value = raw.trim();
        int start = value.indexOf('<');
        int end = value.indexOf('>');
        if (start >= 0 && end > start) {
            return value.substring(start + 1, end).trim();
        }
        return value;
    }

    public static InternetAddress createFromAddress(String rawEmail, String displayName) {
        try {
            String email = parseBareEmail(rawEmail);
            return new InternetAddress(email, displayName(displayName), StandardCharsets.UTF_8.name());
        } catch (UnsupportedEncodingException e) {
            throw new IllegalArgumentException("Invalid from address: " + rawEmail, e);
        }
    }

    /** Resend / API providers: "Edvexa <noreply@example.com>" */
    public static String formattedFrom(String email, String displayName) {
        return createFromAddress(email, displayName).toString();
    }
}
