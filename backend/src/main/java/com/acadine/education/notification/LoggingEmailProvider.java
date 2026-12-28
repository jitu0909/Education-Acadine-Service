package com.acadine.education.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.email.provider", havingValue = "log", matchIfMissing = true)
public class LoggingEmailProvider implements EmailProvider {

    @Override
    public void sendEmail(String to, String subject, String textBody) {
        log.info("[EMAIL -> {}] subject={} body={}", to, subject, textBody.replace("\n", " | "));
    }
}
