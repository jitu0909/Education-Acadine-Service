package com.acadine.education.assessment;

import java.security.SecureRandom;
import java.util.Base64;

public final class ReportTokenGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();

    private ReportTokenGenerator() {
    }

    public static String generate() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
