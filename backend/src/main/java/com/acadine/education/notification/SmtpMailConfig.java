package com.acadine.education.notification;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

import java.nio.charset.StandardCharsets;
import java.util.Properties;

@Configuration
@ConditionalOnProperty(name = "app.email.provider", havingValue = "smtp")
public class SmtpMailConfig {

    @Bean
    JavaMailSender mailSender(
            @Value("${SMTP_HOST:}") String host,
            @Value("${SMTP_PORT:587}") int port,
            @Value("${SMTP_USERNAME:}") String username,
            @Value("${SMTP_PASSWORD:}") String password,
            @Value("${app.email.from:}") String fromEmail,
            @Value("${app.email.from-name:Edvexa}") String fromName) throws Exception {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(host);
        sender.setPort(port);
        sender.setUsername(username);
        sender.setPassword(password);
        sender.setDefaultEncoding(StandardCharsets.UTF_8.name());

        Properties props = sender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.mime.charset", StandardCharsets.UTF_8.name());
        props.put("mail.mime.allowutf8", "true");
        if (fromEmail != null && !fromEmail.isBlank()) {
            props.put("mail.smtp.from", EmailFromFormatter.parseBareEmail(fromEmail));
        }
        return sender;
    }
}
