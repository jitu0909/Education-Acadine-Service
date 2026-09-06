package com.acadine.education.notification.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class NotificationSettingsResponse {

    private boolean absentSmsEnabled;
    private boolean smsEnabled;
    private boolean emailEnabled;
    private boolean whatsappEnabled;
    private boolean resultNotificationsEnabled;
    private boolean serverEmailConfigured;
    private boolean serverSmsConfigured;
}
