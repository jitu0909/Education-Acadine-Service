package com.acadine.education.notification.dto;

import lombok.Data;

@Data
public class NotificationSettingsRequest {

    private Boolean absentSmsEnabled;
    private Boolean smsEnabled;
    private Boolean emailEnabled;
    private Boolean whatsappEnabled;
    private Boolean resultNotificationsEnabled;
}
