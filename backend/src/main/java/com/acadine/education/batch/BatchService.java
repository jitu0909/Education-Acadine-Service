package com.acadine.education.batch;

import com.acadine.education.batch.dto.AssignStudentsRequest;
import com.acadine.education.batch.dto.BatchResponse;
import com.acadine.education.batch.dto.BatchSubjectTeacherAssignment;
import com.acadine.education.batch.dto.BatchSubjectTeacherResponse;
import com.acadine.education.batch.dto.CreateBatchRequest;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchSubjectTeacher;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.batch.repository.BatchSubjectTeacherRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BatchService {

    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final BatchSubjectTeacherRepository batchSubjectTeacherRepository;
    private final BatchEnrollmentService batchEnrollmentService;
    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;
    private final BatchAccessService batchAccessService;

    public List<BatchResponse> list(UserPrincipal principal) {
        Long tenantId = batchRepository.requireTenantId();
        List<Batch> batches;
        if (principal.getRole() == UserRole.TEACHER && principal.getTeacherId() != null) {
            Map<Long, Batch> batchMap = new LinkedHashMap<>();
            batchRepository.findAllByTenantIdAndTeacherIdAndStatus(
                    tenantId, principal.getTeacherId(), "ACTIVE")
                .forEach(batch -> batchMap.put(batch.getId(), batch));
            batchSubjectTeacherRepository
                .findAllByTenantIdAndTeacherIdAndStatus(tenantId, principal.getTeacherId(), "ACTIVE")
                .stream()
                .map(BatchSubjectTeacher::getBatchId)
                .distinct()
                .forEach(batchId -> batchRepository.findByIdAndTenantId(batchId, tenantId)
                    .filter(batch -> "ACTIVE".equals(batch.getStatus()))
                    .ifPresent(batch -> batchMap.put(batch.getId(), batch)));
            batches = new ArrayList<>(batchMap.values());
        } else {
            batches = batchRepository.findAllForCurrentTenant().stream()
                .filter(b -> "ACTIVE".equals(b.getStatus()))
                .toList();
        }
        return batches.stream().map(b -> toResponse(b, tenantId)).toList();
    }

    public BatchResponse getById(UserPrincipal principal, Long id) {
        Batch batch = batchRepository.getByIdForCurrentTenant(id);
        batchAccessService.assertCanAccessBatch(principal, batch);
        return toResponse(batch, batch.getTenantId());
    }

    @Transactional
    public BatchResponse create(CreateBatchRequest request) {
        Long tenantId = batchRepository.requireTenantId();
        validateBatchRequest(tenantId, request);

        Batch batch = new Batch();
        batch.setCourseId(request.getCourseId());
        batch.setTeacherId(request.getTeacherId());
        batch.setName(request.getName());
        batch.setStartDate(request.getStartDate());
        batch.setEndDate(request.getEndDate());
        batch.setClassStartTime(request.getClassStartTime());
        batch.setClassEndTime(request.getClassEndTime());
        batch.setStatus("ACTIVE");
        batch = batchRepository.save(batch);
        syncSubjectTeachers(tenantId, batch.getId(), request.getCourseId(), request.getSubjectTeachers());
        return toResponse(batch, tenantId);
    }

    @Transactional
    public BatchResponse update(Long id, CreateBatchRequest request) {
        Long tenantId = batchRepository.requireTenantId();
        Batch batch = batchRepository.getByIdForCurrentTenant(id);
        validateBatchRequest(tenantId, request);
        batch.setCourseId(request.getCourseId());
        batch.setTeacherId(request.getTeacherId());
        batch.setName(request.getName());
        batch.setStartDate(request.getStartDate() != null ? request.getStartDate() : batch.getStartDate());
        batch.setEndDate(request.getEndDate());
        batch.setClassStartTime(request.getClassStartTime());
        batch.setClassEndTime(request.getClassEndTime());
        batch = batchRepository.save(batch);
        syncSubjectTeachers(tenantId, batch.getId(), request.getCourseId(), request.getSubjectTeachers());
        return toResponse(batch, tenantId);
    }

    @Transactional
    public void delete(Long id) {
        Batch batch = batchRepository.getByIdForCurrentTenant(id);
        batch.setStatus("INACTIVE");
        batchRepository.save(batch);
    }

    @Transactional
    public BatchResponse assignStudents(Long batchId, AssignStudentsRequest request) {
        Long tenantId = batchRepository.requireTenantId();
        Batch batch = batchRepository.getByIdForCurrentTenant(batchId);

        if (request.getStudentIds() == null) {
            return toResponse(batch, tenantId);
        }

        batchEnrollmentService.enrollStudents(tenantId, batchId, request.getStudentIds());

        return toResponse(batch, tenantId);
    }

    private BatchResponse toResponse(Batch batch, Long tenantId) {
        String courseName = courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
            .map(Course::getName).orElse(null);
        String teacherName = null;
        if (batch.getTeacherId() != null) {
            teacherName = teacherRepository.findByIdAndTenantId(batch.getTeacherId(), tenantId)
                .map(Teacher::getName).orElse(null);
        }
        int studentCount = (int) batchStudentRepository
            .findAllByTenantIdAndBatchId(tenantId, batch.getId()).stream()
            .filter(bs -> "ACTIVE".equals(bs.getStatus()))
            .count();

        return BatchResponse.builder()
            .id(batch.getId())
            .courseId(batch.getCourseId())
            .courseName(courseName)
            .teacherId(batch.getTeacherId())
            .teacherName(teacherName)
            .name(batch.getName())
            .startDate(batch.getStartDate())
            .endDate(batch.getEndDate())
            .classStartTime(batch.getClassStartTime())
            .classEndTime(batch.getClassEndTime())
            .status(batch.getStatus())
            .studentCount(studentCount)
            .createdAt(batch.getCreatedAt())
            .subjectTeachers(loadSubjectTeachers(tenantId, batch))
            .build();
    }

    private List<BatchSubjectTeacherResponse> loadSubjectTeachers(Long tenantId, Batch batch) {
        Map<Long, String> subjectNames = subjectRepository
            .findAllByTenantIdAndCourseId(tenantId, batch.getCourseId())
            .stream()
            .collect(Collectors.toMap(Subject::getId, Subject::getName, (a, b) -> a, LinkedHashMap::new));

        return batchSubjectTeacherRepository
            .findAllByTenantIdAndBatchIdAndStatus(tenantId, batch.getId(), "ACTIVE")
            .stream()
            .map(assignment -> {
                String teacherName = null;
                if (assignment.getTeacherId() != null) {
                    teacherName = teacherRepository.findByIdAndTenantId(assignment.getTeacherId(), tenantId)
                        .map(Teacher::getName)
                        .orElse(null);
                }
                return BatchSubjectTeacherResponse.builder()
                    .subjectId(assignment.getSubjectId())
                    .subjectName(subjectNames.get(assignment.getSubjectId()))
                    .teacherId(assignment.getTeacherId())
                    .teacherName(teacherName)
                    .build();
            })
            .toList();
    }

    private void syncSubjectTeachers(
            Long tenantId,
            Long batchId,
            Long courseId,
            List<BatchSubjectTeacherAssignment> assignments) {
        if (assignments == null) {
            return;
        }

        Set<Long> courseSubjectIds = subjectRepository.findAllByTenantIdAndCourseId(tenantId, courseId).stream()
            .filter(subject -> "ACTIVE".equals(subject.getStatus()))
            .map(Subject::getId)
            .collect(Collectors.toSet());

        Set<Long> targetSubjectIds = assignments.stream()
            .map(BatchSubjectTeacherAssignment::getSubjectId)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());

        for (Long subjectId : targetSubjectIds) {
            if (!courseSubjectIds.contains(subjectId)) {
                throw new IllegalArgumentException("Subject does not belong to the selected course");
            }
        }

        for (BatchSubjectTeacherAssignment assignment : assignments) {
            if (assignment.getTeacherId() != null) {
                teacherRepository.findByIdAndTenantId(assignment.getTeacherId(), tenantId)
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher", assignment.getTeacherId()));
            }
        }

        batchSubjectTeacherRepository.findAllByTenantIdAndBatchId(tenantId, batchId).forEach(existing -> {
            if ("ACTIVE".equals(existing.getStatus())
                && !targetSubjectIds.contains(existing.getSubjectId())) {
                existing.setStatus("INACTIVE");
                batchSubjectTeacherRepository.save(existing);
            }
        });

        for (BatchSubjectTeacherAssignment assignment : assignments) {
            BatchSubjectTeacher row = batchSubjectTeacherRepository
                .findByTenantIdAndBatchIdAndSubjectId(tenantId, batchId, assignment.getSubjectId())
                .orElseGet(BatchSubjectTeacher::new);
            row.setBatchId(batchId);
            row.setSubjectId(assignment.getSubjectId());
            row.setTeacherId(assignment.getTeacherId());
            row.setStatus("ACTIVE");
            batchSubjectTeacherRepository.save(row);
        }
    }

    private void validateBatchRequest(Long tenantId, CreateBatchRequest request) {
        courseRepository.findByIdAndTenantId(request.getCourseId(), tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Course", request.getCourseId()));

        if (request.getTeacherId() != null) {
            teacherRepository.findByIdAndTenantId(request.getTeacherId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", request.getTeacherId()));
        }

        assertValidClassTimes(request.getClassStartTime(), request.getClassEndTime());
    }

    private void assertValidClassTimes(String start, String end) {
        if (start == null || start.isBlank() || end == null || end.isBlank()) {
            return;
        }
        int startMinutes = parseClassTimeToMinutes(start);
        int endMinutes = parseClassTimeToMinutes(end);
        if (endMinutes <= startMinutes) {
            throw new IllegalArgumentException("Class end time must be after start time");
        }
    }

    private int parseClassTimeToMinutes(String display) {
        String trimmed = display.trim();
        var withMeridiem = java.util.regex.Pattern
            .compile("^(\\d{1,2}):(\\d{2})(?::\\d{2})?\\s*(AM|PM)$", java.util.regex.Pattern.CASE_INSENSITIVE)
            .matcher(trimmed);
        if (withMeridiem.matches()) {
            int hours = Integer.parseInt(withMeridiem.group(1));
            int minutes = Integer.parseInt(withMeridiem.group(2));
            String meridiem = withMeridiem.group(3).toUpperCase(java.util.Locale.ENGLISH);
            if ("PM".equals(meridiem) && hours < 12) {
                hours += 12;
            }
            if ("AM".equals(meridiem) && hours == 12) {
                hours = 0;
            }
            return hours * 60 + minutes;
        }

        var twentyFourHour = java.util.regex.Pattern
            .compile("^(\\d{1,2}):(\\d{2})(?::\\d{2})?$")
            .matcher(trimmed);
        if (twentyFourHour.matches()) {
            int hours = Integer.parseInt(twentyFourHour.group(1));
            int minutes = Integer.parseInt(twentyFourHour.group(2));
            return hours * 60 + minutes;
        }

        throw new IllegalArgumentException("Invalid class time format");
    }
}
