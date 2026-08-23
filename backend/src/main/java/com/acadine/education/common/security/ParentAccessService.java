package com.acadine.education.common.security;

import com.acadine.education.parent.repository.ParentStudentLinkRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ParentAccessService {

    private final ParentStudentLinkRepository parentStudentLinkRepository;

    public void assertCanAccessStudent(UserPrincipal principal, Long studentId) {
        if (principal.getRole() == UserRole.INSTITUTE_ADMIN || principal.isSuperAdmin()) {
            return;
        }
        if (principal.getRole() == UserRole.PARENT) {
            Long tenantId = parentStudentLinkRepository.requireTenantId();
            if (principal.getLinkedStudentIds() == null
                || !principal.getLinkedStudentIds().contains(studentId)) {
                if (!parentStudentLinkRepository.existsByTenantIdAndParentUserIdAndStudentId(
                    tenantId, principal.getId(), studentId)) {
                    throw new AccessDeniedException("You do not have access to this student");
                }
            }
            return;
        }
        throw new AccessDeniedException("Access denied");
    }
}
