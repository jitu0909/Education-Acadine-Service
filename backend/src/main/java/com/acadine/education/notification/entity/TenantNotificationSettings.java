package com.acadine.education.notification.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "tenant_notification_settings")
@Getter
@Setter
public class TenantNotificationSettings {

    @Id
    @Column(name = "tenant_id")
    private Long tenantId;

    @Column(name = "absent_sms_enabled", nullable = false)
    private boolean absentSmsEnabled = false;

    @Column(name = "sms_enabled", nullable = false)
    private boolean smsEnabled = false;

    @Column(name = "email_enabled", nullable = false)
    private boolean emailEnabled = false;

    @Column(name = "whatsapp_enabled", nullable = false)
    private boolean whatsappEnabled = false;

    @Column(name = "result_notifications_enabled", nullable = false)
    private boolean resultNotificationsEnabled = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
