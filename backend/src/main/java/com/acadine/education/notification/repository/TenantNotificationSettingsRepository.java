package com.acadine.education.notification.repository;

import com.acadine.education.notification.entity.TenantNotificationSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantNotificationSettingsRepository extends JpaRepository<TenantNotificationSettings, Long> {
}
