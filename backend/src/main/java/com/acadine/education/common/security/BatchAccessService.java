package com.acadine.education.common.security;

import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BatchAccessService {

    private final BatchRepository batchRepository;

    public void assertCanAccessBatch(UserPrincipal principal, Long batchId) {
        Batch batch = batchRepository.findByIdAndTenantId(batchId, batchRepository.requireTenantId())
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        assertCanAccessBatch(principal, batch);
    }

    public void assertCanAccessBatch(UserPrincipal principal, Batch batch) {
        if (principal.getRole() == UserRole.INSTITUTE_ADMIN || principal.isSuperAdmin()) {
            return;
        }
        if (principal.getRole() == UserRole.TEACHER) {
            if (principal.getTeacherId() == null
                || !principal.getTeacherId().equals(batch.getTeacherId())) {
                throw new AccessDeniedException("You do not have access to this batch");
            }
            return;
        }
        if (principal.getRole() == UserRole.STUDENT) {
            if (principal.getBatchId() == null
                || !principal.getBatchId().equals(batch.getId())) {
                throw new AccessDeniedException("You do not have access to this batch");
            }
            return;
        }
        throw new AccessDeniedException("Access denied");
    }

    public List<Long> teacherBatchIds(UserPrincipal principal) {
        if (principal.getTeacherId() == null) {
            return List.of();
        }
        Long tenantId = batchRepository.requireTenantId();
        return batchRepository.findAllByTenantIdAndTeacherIdAndStatus(
                tenantId, principal.getTeacherId(), "ACTIVE")
            .stream()
            .map(Batch::getId)
            .toList();
    }
}
