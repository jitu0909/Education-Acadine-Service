package com.acadine.education.notification;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class HttpSmsGatewayProviderTest {

    @Test
    void missingGatewayUrlDoesNotThrow() {
        HttpSmsGatewayProvider provider = new HttpSmsGatewayProvider();
        ReflectionTestUtils.setField(provider, "gatewayUrl", "");
        ReflectionTestUtils.setField(provider, "gatewayApiKey", "");

        assertDoesNotThrow(() -> provider.sendSms("9876543210", "absent alert"));
    }
}
