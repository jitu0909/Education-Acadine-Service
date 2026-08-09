package com.acadine.education.notice;

import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.notice.dto.CreateNoticeRequest;
import com.acadine.education.notice.dto.NoticeResponse;
import com.acadine.education.notice.entity.Notice;
import com.acadine.education.notice.repository.NoticeRepository;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final BatchRepository batchRepository;
    private final StudentRepository studentRepository;

    public List<NoticeResponse> list(UserPrincipal principal) {
        Long tenantId = noticeRepository.requireTenantId();
        List<Notice> notices = noticeRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId);

        if (principal.getRole() == UserRole.STUDENT) {
            Long studentBatchId = findStudentBatchId(principal.getId(), tenantId);
            notices = notices.stream()
                .filter(n -> "PUBLISHED".equals(n.getStatus()))
                .filter(n -> n.getBatchId() == null || n.getBatchId().equals(studentBatchId))
                .toList();
        }

        return notices.stream().map(n -> toResponse(n, tenantId)).toList();
    }

    public NoticeResponse getById(Long id) {
        Notice notice = noticeRepository.getByIdForCurrentTenant(id);
        return toResponse(notice, notice.getTenantId());
    }

    @Transactional
    public NoticeResponse create(CreateNoticeRequest request, Long userId) {
        Long tenantId = noticeRepository.requireTenantId();
        validateBatch(request.getBatchId(), tenantId);

        Notice notice = new Notice();
        notice.setTitle(request.getTitle());
        notice.setContent(request.getContent());
        notice.setBatchId(request.getBatchId());
        notice.setStatus(request.getStatus() != null ? request.getStatus() : "DRAFT");
        if ("PUBLISHED".equals(notice.getStatus())) {
            notice.setPublishedBy(userId);
            notice.setPublishedAt(Instant.now());
        }
        return toResponse(noticeRepository.save(notice), tenantId);
    }

    @Transactional
    public NoticeResponse update(Long id, CreateNoticeRequest request) {
        Long tenantId = noticeRepository.requireTenantId();
        Notice notice = noticeRepository.getByIdForCurrentTenant(id);
        validateBatch(request.getBatchId(), tenantId);
        notice.setTitle(request.getTitle());
        notice.setContent(request.getContent());
        notice.setBatchId(request.getBatchId());
        return toResponse(noticeRepository.save(notice), tenantId);
    }

    @Transactional
    public NoticeResponse publish(Long id, Long userId) {
        Notice notice = noticeRepository.getByIdForCurrentTenant(id);
        notice.setStatus("PUBLISHED");
        notice.setPublishedBy(userId);
        notice.setPublishedAt(Instant.now());
        return toResponse(noticeRepository.save(notice), notice.getTenantId());
    }

    @Transactional
    public void delete(Long id) {
        noticeRepository.delete(noticeRepository.getByIdForCurrentTenant(id));
    }

    private void validateBatch(Long batchId, Long tenantId) {
        if (batchId != null) {
            batchRepository.findByIdAndTenantId(batchId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        }
    }

    private Long findStudentBatchId(Long userId, Long tenantId) {
        return studentRepository.findAllByTenantIdAndStatus(tenantId, "ACTIVE").stream()
            .filter(s -> userId.equals(s.getUserId()))
            .map(Student::getBatchId)
            .findFirst()
            .orElse(null);
    }

    private NoticeResponse toResponse(Notice notice, Long tenantId) {
        String batchName = null;
        if (notice.getBatchId() != null) {
            batchName = batchRepository.findByIdAndTenantId(notice.getBatchId(), tenantId)
                .map(Batch::getName).orElse(null);
        }
        return NoticeResponse.builder()
            .id(notice.getId())
            .title(notice.getTitle())
            .content(notice.getContent())
            .batchId(notice.getBatchId())
            .batchName(batchName)
            .status(notice.getStatus())
            .publishedAt(notice.getPublishedAt())
            .createdAt(notice.getCreatedAt())
            .build();
    }
}
