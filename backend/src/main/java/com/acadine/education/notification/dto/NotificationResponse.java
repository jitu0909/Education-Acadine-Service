package com.acadine.education.notification.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class NotificationResponse {

    private Long id;
    private String title;
    private String message;
    private String type;
    private String channel;
    private boolean read;
    private Instant createdAt;
}
