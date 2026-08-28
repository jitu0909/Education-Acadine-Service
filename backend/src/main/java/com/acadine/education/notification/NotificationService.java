package com.acadine.education.notification;

import com.acadine.education.assessment.entity.Exam;
import com.acadine.education.assessment.entity.ExamResult;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.notification.dto.NotificationResponse;
import com.acadine.education.notification.dto.NotificationSettingsRequest;
import com.acadine.education.notification.dto.NotificationSettingsResponse;
import com.acadine.education.notification.entity.Notification;
import com.acadine.education.notification.entity.TenantNotificationSettings;
import com.acadine.education.notification.repository.NotificationRepository;
import com.acadine.education.notification.repository.TenantNotificationSettingsRepository;
import com.acadine.education.parent.entity.ParentStudentLink;
import com.acadine.education.parent.repository.ParentStudentLinkRepository;
import com.acadine.education.student.entity.Student;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final TenantNotificationSettingsRepository settingsRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final TenantRepository tenantRepository;
    private final SmsProvider smsProvider;
    private final EmailProvider emailProvider;
    private final UserRepository userRepository;

    @Value("${app.public-base-url:http://localhost:3000}")
    private String publicBaseUrl;

    public List<NotificationResponse> listForUser(Long tenantId, Long userId) {
        return notificationRepository.findAllByTenantIdAndUserIdOrderByCreatedAtDesc(tenantId, userId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public long unreadCount(Long tenantId, Long userId) {
        return notificationRepository.countByTenantIdAndUserIdAndReadAtIsNull(tenantId, userId);
    }

    @Transactional
    public void markRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.getByIdForCurrentTenant(notificationId);
        if (!notification.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Notification not found");
        }
        notification.setReadAt(Instant.now());
        notificationRepository.save(notification);
    }

    public NotificationSettingsResponse getSettings(Long tenantId) {
        return toSettingsResponse(getOrCreateSettings(tenantId));
    }

    @Transactional
    public NotificationSettingsResponse updateSettings(Long tenantId, NotificationSettingsRequest request) {
        TenantNotificationSettings settings = getOrCreateSettings(tenantId);
        if (request.getAbsentSmsEnabled() != null) {
            settings.setAbsentSmsEnabled(request.getAbsentSmsEnabled());
        }
        if (request.getSmsEnabled() != null) {
            settings.setSmsEnabled(request.getSmsEnabled());
        }
        if (request.getEmailEnabled() != null) {
            settings.setEmailEnabled(request.getEmailEnabled());
        }
        if (request.getWhatsappEnabled() != null) {
            settings.setWhatsappEnabled(request.getWhatsappEnabled());
        }
        if (request.getResultNotificationsEnabled() != null) {
            settings.setResultNotificationsEnabled(request.getResultNotificationsEnabled());
        }
        settings.setUpdatedAt(Instant.now());
        return toSettingsResponse(settingsRepository.save(settings));
    }

    @Transactional
    public void notifyStudentAbsent(Student student, Batch batch, LocalDate date, Long tenantId) {
        TenantNotificationSettings settings = getOrCreateSettings(tenantId);
        Tenant tenant = tenantRepository.findById(tenantId).orElse(null);
        String instituteName = tenant != null ? tenant.getName() : "Institute";
        String batchTime = formatBatchTime(batch);
        String message = String.format(
            "%s was absent today at %s for the batch that starts at %s.%n%nThank you,%n%s",
            student.getName(), instituteName, batchTime, instituteName);

        List<ParentStudentLink> links = parentStudentLinkRepository
            .findAllByTenantIdAndStudentId(tenantId, student.getId());
        for (ParentStudentLink link : links) {
            createInApp(link.getParentUserId(), tenantId,
                "Attendance alert", message, "ATTENDANCE_ABSENT", "ATTENDANCE", student.getId());
        }

        if (settings.isAbsentSmsEnabled() && settings.isSmsEnabled()
            && student.getParentMobile() != null && !student.getParentMobile().isBlank()) {
            try {
                smsProvider.sendSms(student.getParentMobile(), message);
                log.info("Absent SMS sent for student {} to {}", student.getId(), student.getParentMobile());
            } catch (Exception e) {
                log.warn("Failed to send absent SMS for student {}: {}", student.getId(), e.getMessage());
            }
        }

        if (settings.isWhatsappEnabled() && student.getParentMobile() != null) {
            log.info("[WHATSAPP -> {}] {}", student.getParentMobile(), message);
        }

        sendParentEmails(settings, links, "Attendance alert: " + student.getName(), message);
    }

    @Transactional
    public void notifyExamResultPublished(
            ExamResult result, Exam exam, Student student, Batch batch, Long tenantId) {
        TenantNotificationSettings settings = getOrCreateSettings(tenantId);
        if (!settings.isResultNotificationsEnabled()) {
            return;
        }

        Tenant tenant = tenantRepository.findById(tenantId).orElse(null);
        String instituteName = tenant != null ? tenant.getName() : "Institute";
        String firstName = student.getName().split(" ")[0];
        String reportUrl = publicBaseUrl + "/public-report/" + result.getPublicReportToken();
        String scoreLine = exam.getMaxMarks() != null
            ? result.getMarksObtained() + "/" + exam.getMaxMarks()
            : String.valueOf(result.getMarksObtained());
        String testLabel = exam.getTopic() != null && !exam.getTopic().isBlank()
            ? exam.getTitle() + " (" + exam.getTopic() + ")"
            : exam.getTitle();

        String message = String.format(
            "Hi %s,%n%nYour result for %s is out!%nScore: %s%n%n"
                + "Tap the link below for the detailed report:%n%s%n%nThank you,%n%s",
            firstName, testLabel, scoreLine, reportUrl, instituteName);

        List<ParentStudentLink> links = parentStudentLinkRepository
            .findAllByTenantIdAndStudentId(tenantId, student.getId());
        for (ParentStudentLink link : links) {
            createInApp(link.getParentUserId(), tenantId,
                "Test result published", message, "EXAM_RESULT", "EXAM_RESULT", result.getId());
        }

        String mobile = student.getParentMobile();
        if (mobile != null && !mobile.isBlank()) {
            if (settings.isSmsEnabled()) {
                try {
                    smsProvider.sendSms(mobile, message);
                    log.info("Result SMS sent for student {} to {}", student.getId(), mobile);
                } catch (Exception e) {
                    log.warn("Failed to send result SMS for student {}: {}", student.getId(), e.getMessage());
                }
            }
            if (settings.isWhatsappEnabled()) {
                log.info("[WHATSAPP -> {}] {}", mobile, message);
                if (result.getAnswerSheetUrl() != null && !result.getAnswerSheetUrl().isBlank()) {
                    log.info("[WHATSAPP attachment -> {}] {}", mobile, result.getAnswerSheetUrl());
                }
            }
            sendParentEmails(settings, links, "Test result: " + exam.getTitle(), message);
        }
    }

    private void sendParentEmails(
            TenantNotificationSettings settings,
            List<ParentStudentLink> links,
            String subject,
            String message) {
        if (!settings.isEmailEnabled()) {
            return;
        }
        for (String email : resolveParentEmails(links)) {
            try {
                emailProvider.sendEmail(email, subject, message);
            } catch (Exception e) {
                log.warn("Failed to send email to {}: {}", email, e.getMessage());
            }
        }
    }

    private List<String> resolveParentEmails(List<ParentStudentLink> links) {
        return links.stream()
            .map(ParentStudentLink::getParentUserId)
            .map(userRepository::findById)
            .filter(Optional::isPresent)
            .map(opt -> opt.get().getEmail())
            .filter(Objects::nonNull)
            .map(String::trim)
            .filter(email -> !email.isBlank())
            .distinct()
            .toList();
    }

    private String formatBatchTime(Batch batch) {
        if (batch.getClassStartTime() != null && batch.getClassEndTime() != null) {
            return batch.getClassStartTime() + "-" + batch.getClassEndTime();
        }
        if (batch.getClassStartTime() != null) {
            return batch.getClassStartTime();
        }
        return batch.getName();
    }

    private void createInApp(
            Long userId, Long tenantId, String title, String message,
            String type, String referenceType, Long referenceId) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setChannel("IN_APP");
        notification.setReferenceType(referenceType);
        notification.setReferenceId(referenceId);
        notificationRepository.save(notification);
    }

    private TenantNotificationSettings getOrCreateSettings(Long tenantId) {
        return settingsRepository.findById(tenantId).orElseGet(() -> {
            TenantNotificationSettings settings = new TenantNotificationSettings();
            settings.setTenantId(tenantId);
            return settingsRepository.save(settings);
        });
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
            .id(n.getId())
            .title(n.getTitle())
            .message(n.getMessage())
            .type(n.getType())
            .channel(n.getChannel())
            .read(n.getReadAt() != null)
            .createdAt(n.getCreatedAt())
            .build();
    }

    private NotificationSettingsResponse toSettingsResponse(TenantNotificationSettings s) {
        return NotificationSettingsResponse.builder()
            .absentSmsEnabled(s.isAbsentSmsEnabled())
            .smsEnabled(s.isSmsEnabled())
            .emailEnabled(s.isEmailEnabled())
            .whatsappEnabled(s.isWhatsappEnabled())
            .resultNotificationsEnabled(s.isResultNotificationsEnabled())
            .build();
    }
}
