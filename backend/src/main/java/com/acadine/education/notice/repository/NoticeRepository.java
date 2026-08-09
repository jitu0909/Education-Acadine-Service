package com.acadine.education.notice.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.notice.entity.Notice;

import java.util.List;

public interface NoticeRepository extends TenantAwareRepository<Notice> {

    @Override
    default String getEntityName() {
        return "Notice";
    }

    List<Notice> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);

    List<Notice> findAllByTenantIdAndStatusOrderByPublishedAtDesc(
        Long tenantId, String status);
}
