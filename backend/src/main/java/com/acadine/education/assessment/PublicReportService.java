package com.acadine.education.assessment;

import com.acadine.education.assessment.dto.PublicReportResponse;
import com.acadine.education.assessment.dto.TopicPerformanceResponse;
import com.acadine.education.assessment.entity.Exam;
import com.acadine.education.assessment.entity.ExamResult;
import com.acadine.education.assessment.repository.ExamRepository;
import com.acadine.education.assessment.repository.ExamResultRepository;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PublicReportService {

    private final ExamResultRepository examResultRepository;
    private final ExamRepository examRepository;
    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;
    private final SubjectRepository subjectRepository;
    private final TenantRepository tenantRepository;
    private final ExamService examService;

    @Value("${app.public-base-url:http://localhost:3000}")
    private String publicBaseUrl;

    public PublicReportResponse getByToken(String token) {
        ExamResult result = examResultRepository.findByPublicReportToken(token)
            .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        if (!"PUBLISHED".equals(result.getStatus())) {
            throw new ResourceNotFoundException("Report not found");
        }

        Long tenantId = result.getTenantId();
        Exam exam = examRepository.findByIdAndTenantId(result.getTestId(), tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Test", result.getTestId()));
        Student student = studentRepository.findByIdAndTenantId(result.getStudentId(), tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", result.getStudentId()));
        Tenant tenant = tenantRepository.findById(tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Institute", tenantId));

        Batch batch = exam.getBatchId() != null
            ? batchRepository.findByIdAndTenantId(exam.getBatchId(), tenantId).orElse(null)
            : null;
        String subjectName = exam.getSubjectId() != null
            ? subjectRepository.findByIdAndTenantId(exam.getSubjectId(), tenantId)
                .map(Subject::getName).orElse(null)
            : null;

        BigDecimal percentage = null;
        if (result.getMarksObtained() != null && exam.getMaxMarks() != null
            && exam.getMaxMarks().compareTo(BigDecimal.ZERO) > 0) {
            percentage = result.getMarksObtained()
                .multiply(new BigDecimal("100"))
                .divide(exam.getMaxMarks(), 1, RoundingMode.HALF_UP);
        }

        List<ExamResult> allResults = examResultRepository
            .findAllByTenantIdAndTestIdOrderByCreatedAtDesc(tenantId, exam.getId())
            .stream()
            .filter(r -> "PUBLISHED".equals(r.getStatus()) && r.getMarksObtained() != null)
            .sorted(Comparator.comparing(ExamResult::getMarksObtained).reversed())
            .toList();

        int totalStudents = allResults.size();
        Integer rank = null;
        String percentileLabel = null;
        BigDecimal classAverageMarks = null;
        BigDecimal classAveragePercentage = null;
        BigDecimal classTopMarks = null;
        if (!allResults.isEmpty()) {
            classTopMarks = allResults.get(0).getMarksObtained();
            BigDecimal totalMarks = allResults.stream()
                .map(ExamResult::getMarksObtained)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            classAverageMarks = totalMarks.divide(
                BigDecimal.valueOf(allResults.size()), 1, RoundingMode.HALF_UP);
            if (exam.getMaxMarks() != null && exam.getMaxMarks().compareTo(BigDecimal.ZERO) > 0) {
                classAveragePercentage = classAverageMarks
                    .multiply(new BigDecimal("100"))
                    .divide(exam.getMaxMarks(), 1, RoundingMode.HALF_UP);
            }
        }
        for (int i = 0; i < allResults.size(); i++) {
            if (allResults.get(i).getStudentId().equals(result.getStudentId())) {
                rank = i + 1;
                if (totalStudents > 0) {
                    int topPct = (int) Math.ceil((rank * 100.0) / totalStudents);
                    percentileLabel = "Top " + topPct + "%";
                }
                break;
            }
        }

        List<TopicPerformanceResponse> topics = examService.buildTopicPerformanceForStudent(
            tenantId, result.getStudentId());
        int weakTopicCount = (int) topics.stream().filter(TopicPerformanceResponse::isWeak).count();

        return PublicReportResponse.builder()
            .instituteName(tenant.getName())
            .studentName(student.getName())
            .batchName(batch != null ? batch.getName() : null)
            .batchTimeLabel(formatBatchTime(batch))
            .subjectName(subjectName)
            .testTitle(exam.getTitle())
            .topic(exam.getTopic())
            .testDate(exam.getScheduledAt())
            .marksObtained(result.getMarksObtained())
            .maxMarks(exam.getMaxMarks())
            .percentage(percentage)
            .grade(result.getGrade())
            .remarks(result.getRemarks())
            .durationMinutes(exam.getDurationMinutes())
            .classAverageMarks(classAverageMarks)
            .classAveragePercentage(classAveragePercentage)
            .classTopMarks(classTopMarks)
            .weakTopicCount(weakTopicCount > 0 ? weakTopicCount : null)
            .rank(rank)
            .totalStudents(totalStudents > 0 ? totalStudents : null)
            .percentileLabel(percentileLabel)
            .answerSheetUrl(result.getAnswerSheetUrl())
            .publicReportUrl(publicBaseUrl + "/public-report/" + token)
            .topicPerformance(topics)
            .build();
    }

    private String formatBatchTime(Batch batch) {
        if (batch == null) {
            return null;
        }
        if (batch.getClassStartTime() != null && batch.getClassEndTime() != null) {
            return batch.getClassStartTime() + " - " + batch.getClassEndTime();
        }
        if (batch.getClassStartTime() != null) {
            return batch.getClassStartTime();
        }
        return batch.getName();
    }
}
