package com.acadine.education.notification.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.notification.entity.Notification;

import java.util.List;

public interface NotificationRepository extends TenantAwareRepository<Notification> {

    @Override
    default String getEntityName() {
        return "Notification";
    }

    List<Notification> findAllByTenantIdAndUserIdOrderByCreatedAtDesc(Long tenantId, Long userId);

    long countByTenantIdAndUserIdAndReadAtIsNull(Long tenantId, Long userId);
}
