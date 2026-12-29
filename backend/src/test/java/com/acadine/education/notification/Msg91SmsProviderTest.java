package com.acadine.education.notification;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;

class Msg91SmsProviderTest {

    @Test
    void missingAuthKeyDoesNotThrow() {
        Msg91SmsProvider provider = new Msg91SmsProvider();
        ReflectionTestUtils.setField(provider, "authKey", "");
        ReflectionTestUtils.setField(provider, "senderId", "EDVEXA");
        ReflectionTestUtils.setField(provider, "route", "4");

        assertDoesNotThrow(() -> provider.sendSms("9876543210", "test message"));
    }

    @Test
    void missingSenderIdDoesNotThrow() {
        Msg91SmsProvider provider = new Msg91SmsProvider();
        ReflectionTestUtils.setField(provider, "authKey", "dummy-key");
        ReflectionTestUtils.setField(provider, "senderId", " ");
        ReflectionTestUtils.setField(provider, "route", "4");

        assertDoesNotThrow(() -> provider.sendSms("9876543210", "test message"));
    }

    @Test
    void normalizeMobileAddsCountryCode() {
        assertEquals("919876543210", Msg91SmsProvider.normalizeMobile("9876543210"));
        assertEquals("919876543210", Msg91SmsProvider.normalizeMobile("+91 98765 43210"));
        assertEquals("919876543210", Msg91SmsProvider.normalizeMobile("09876543210"));
    }
}
