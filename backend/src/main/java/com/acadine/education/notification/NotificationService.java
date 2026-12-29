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
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    private final NotificationRepository notificationRepository;
    private final TenantNotificationSettingsRepository settingsRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final TenantRepository tenantRepository;
    private final SmsProvider smsProvider;
    private final EmailProvider emailProvider;
    private final UserRepository userRepository;

    @Value("${app.public-base-url:http://localhost:3000}")
    private String publicBaseUrl;

    @Value("${app.email.provider:log}")
    private String configuredEmailProvider;

    @Value("${app.email.from:}")
    private String emailFrom;

    @Value("${app.email.resend.api-key:}")
    private String resendApiKey;

    @Value("${SMTP_HOST:}")
    private String smtpHost;

    @Value("${app.sms.provider:log}")
    private String configuredSmsProvider;

    @Value("${app.sms.msg91.auth-key:}")
    private String msg91AuthKey;

    @Value("${app.sms.msg91.sender-id:}")
    private String msg91SenderId;

    @Value("${app.sms.gateway-url:}")
    private String smsGatewayUrl;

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
        notifyStudentAbsent(student, batch, null, date, tenantId);
    }

    @Transactional
    public void notifyStudentAbsent(
            Student student, Batch batch, String subjectName, LocalDate date, Long tenantId) {
        TenantNotificationSettings settings = getOrCreateSettings(tenantId);
        Tenant tenant = tenantRepository.findById(tenantId).orElse(null);
        String instituteName = tenant != null ? tenant.getName() : "Institute";
        String batchTime = formatBatchTime(batch);
        String dateLabel = date.format(DATE_FMT);
        String subjectLabel = subjectName != null && !subjectName.isBlank()
            ? " for " + subjectName
            : "";
        String smsMessage = String.format(
            "%s was absent on %s%s at %s (batch %s). - %s",
            student.getName(), dateLabel, subjectLabel, instituteName, batchTime, instituteName);

        List<ParentStudentLink> links = parentStudentLinkRepository
            .findAllByTenantIdAndStudentId(tenantId, student.getId());

        String inAppMessage = String.format(
            "%s was absent today at %s%s for the batch that starts at %s.%n%nThank you,%n%s",
            student.getName(), instituteName, subjectLabel, batchTime, instituteName);
        for (ParentStudentLink link : links) {
            createInApp(link.getParentUserId(), tenantId,
                "Attendance alert", inAppMessage, "ATTENDANCE_ABSENT", "ATTENDANCE", student.getId());
        }

        sendAbsentSms(settings, student, smsMessage);
        sendParentEmails(
            settings,
            student,
            links,
            "EDVEXA · Attendance Update — " + student.getName(),
            NotificationEmailTemplates.absentHtml(
                student.getName(), instituteName, batchTime, dateLabel, subjectName),
            NotificationEmailTemplates.absentText(
                student.getName(), instituteName, batchTime, dateLabel, subjectName));

        if (settings.isWhatsappEnabled() && student.getParentMobile() != null) {
            log.info("[WHATSAPP -> {}] {}", student.getParentMobile(), smsMessage);
        }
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

        String smsMessage = String.format(
            "Hi %s, result for %s: %s. Report: %s - %s",
            firstName, testLabel, scoreLine, reportUrl, instituteName);

        List<ParentStudentLink> links = parentStudentLinkRepository
            .findAllByTenantIdAndStudentId(tenantId, student.getId());

        String inAppMessage = String.format(
            "Hi %s,%n%nYour result for %s is out!%nScore: %s%n%n"
                + "Tap the link below for the detailed report:%n%s%n%nThank you,%n%s",
            firstName, testLabel, scoreLine, reportUrl, instituteName);
        for (ParentStudentLink link : links) {
            createInApp(link.getParentUserId(), tenantId,
                "Test result published", inAppMessage, "EXAM_RESULT", "EXAM_RESULT", result.getId());
        }

        sendResultSms(settings, student, smsMessage);
        sendParentEmails(
            settings,
            student,
            links,
            "EDVEXA · Test Result — " + exam.getTitle(),
            NotificationEmailTemplates.examResultHtml(firstName, testLabel, scoreLine, reportUrl, instituteName),
            NotificationEmailTemplates.examResultText(firstName, testLabel, scoreLine, reportUrl, instituteName));

        if (settings.isWhatsappEnabled() && student.getParentMobile() != null) {
            log.info("[WHATSAPP -> {}] {}", student.getParentMobile(), smsMessage);
            if (result.getAnswerSheetUrl() != null && !result.getAnswerSheetUrl().isBlank()) {
                log.info("[WHATSAPP attachment -> {}] {}", student.getParentMobile(), result.getAnswerSheetUrl());
            }
        }
    }

    private void sendAbsentSms(
            TenantNotificationSettings settings, Student student, String message) {
        if (!settings.isAbsentSmsEnabled() || !settings.isSmsEnabled()) {
            return;
        }
        sendSmsToParentMobile(student, message, "absent");
    }

    private void sendResultSms(
            TenantNotificationSettings settings, Student student, String message) {
        if (!settings.isSmsEnabled()) {
            return;
        }
        sendSmsToParentMobile(student, message, "result");
    }

    private void sendSmsToParentMobile(Student student, String message, String kind) {
        String mobile = student.getParentMobile();
        if (mobile == null || mobile.isBlank()) {
            log.info("Skipping {} SMS for student {} — parent mobile not set", kind, student.getId());
            return;
        }
        try {
            smsProvider.sendSms(mobile, message);
            log.info("{} SMS sent for student {} to {}", kind, student.getId(), mobile);
        } catch (Exception e) {
            log.warn("Failed to send {} SMS for student {}: {}", kind, student.getId(), e.getMessage());
        }
    }

    private void sendParentEmails(
            TenantNotificationSettings settings,
            Student student,
            List<ParentStudentLink> links,
            String subject,
            String htmlBody,
            String textBody) {
        if (!settings.isEmailEnabled()) {
            return;
        }
        List<String> recipients = resolveParentEmails(student, links);
        if (recipients.isEmpty()) {
            log.info("Skipping email for student {} — no parent email on file", student.getId());
            return;
        }
        for (String email : recipients) {
            try {
                emailProvider.sendHtmlEmail(email, subject, htmlBody, textBody);
                log.info("Parent email sent for student {} to {}", student.getId(), email);
            } catch (Exception e) {
                log.warn("Failed to send email to {}: {}", email, e.getMessage());
            }
        }
    }

    private List<String> resolveParentEmails(Student student, List<ParentStudentLink> links) {
        Set<String> emails = new LinkedHashSet<>();
        if (student.getParentEmail() != null && !student.getParentEmail().isBlank()) {
            emails.add(student.getParentEmail().trim().toLowerCase());
        }
        links.stream()
            .map(ParentStudentLink::getParentUserId)
            .map(userRepository::findById)
            .filter(Optional::isPresent)
            .map(opt -> opt.get().getEmail())
            .filter(Objects::nonNull)
            .map(String::trim)
            .filter(email -> !email.isBlank())
            .map(String::toLowerCase)
            .forEach(emails::add);
        return new ArrayList<>(emails);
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
            .serverEmailConfigured(isServerEmailConfigured())
            .serverSmsConfigured(isServerSmsConfigured())
            .build();
    }

    private boolean isServerEmailConfigured() {
        if ("log".equalsIgnoreCase(configuredEmailProvider)
            || emailFrom == null
            || emailFrom.isBlank()) {
            return false;
        }
        if ("resend".equalsIgnoreCase(configuredEmailProvider)) {
            return resendApiKey != null && !resendApiKey.isBlank();
        }
        if ("smtp".equalsIgnoreCase(configuredEmailProvider)) {
            return smtpHost != null && !smtpHost.isBlank();
        }
        return true;
    }

    private boolean isServerSmsConfigured() {
        if ("log".equalsIgnoreCase(configuredSmsProvider)) {
            return false;
        }
        if ("msg91".equalsIgnoreCase(configuredSmsProvider)) {
            return msg91AuthKey != null && !msg91AuthKey.isBlank()
                && msg91SenderId != null && !msg91SenderId.isBlank();
        }
        if ("http".equalsIgnoreCase(configuredSmsProvider)) {
            return smsGatewayUrl != null && !smsGatewayUrl.isBlank();
        }
        return true;
    }
}
