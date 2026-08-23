package com.acadine.education.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class LoggingSmsProvider implements SmsProvider {

    @Override
    public void sendSms(String mobile, String message) {
        log.info("[SMS -> {}] {}", mobile, message);
    }
}
