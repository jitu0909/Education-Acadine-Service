package com.acadine.education.fee;

import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.fee.dto.CreateRecurringFeePlanRequest;
import com.acadine.education.fee.dto.GenerateMonthlyFeesResponse;
import com.acadine.education.fee.dto.RecurringFeePlanResponse;
import com.acadine.education.fee.entity.Fee;
import com.acadine.education.fee.entity.RecurringFeePlan;
import com.acadine.education.fee.repository.FeeRepository;
import com.acadine.education.fee.repository.RecurringFeePlanRepository;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.common.context.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecurringFeeService {

    private static final DateTimeFormatter PERIOD_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM");
    private static final DateTimeFormatter MONTH_LABEL =
        DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);

    private final RecurringFeePlanRepository recurringFeePlanRepository;
    private final FeeRepository feeRepository;
    private final StudentRepository studentRepository;
    private final TenantRepository tenantRepository;

    public List<RecurringFeePlanResponse> listPlans() {
        Long tenantId = recurringFeePlanRepository.requireTenantId();
        return recurringFeePlanRepository
            .findAllByTenantIdAndStatusOrderByCreatedAtDesc(tenantId, "ACTIVE")
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public List<RecurringFeePlanResponse> createPlans(CreateRecurringFeePlanRequest request) {
        Long tenantId = recurringFeePlanRepository.requireTenantId();
        List<Student> targets = resolveTargets(tenantId, request);
        List<RecurringFeePlanResponse> created = new ArrayList<>();

        for (Student student : targets) {
            RecurringFeePlan plan = new RecurringFeePlan();
            plan.setStudentId(student.getId());
            plan.setTitle(request.getTitle().trim());
            plan.setAmount(request.getAmount());
            plan.setDueDayOfMonth(request.getDueDayOfMonth());
            plan.setStatus("ACTIVE");
            created.add(toResponse(recurringFeePlanRepository.save(plan)));
        }

        return created;
    }

    @Transactional
    public GenerateMonthlyFeesResponse generateForCurrentTenant(YearMonth period) {
        Long tenantId = recurringFeePlanRepository.requireTenantId();
        int created = generateForTenant(tenantId, period);
        return GenerateMonthlyFeesResponse.builder()
            .period(period.format(PERIOD_FORMAT))
            .feesCreated(created)
            .build();
    }

    @Transactional
    public void generateForAllTenants(YearMonth period) {
        for (Tenant tenant : tenantRepository.findAll()) {
            if (!"ACTIVE".equals(tenant.getStatus())) {
                continue;
            }
            TenantContext.setTenantId(tenant.getId());
            try {
                int created = generateForTenant(tenant.getId(), period);
                if (created > 0) {
                    log.info("Generated {} recurring fee(s) for tenant {} ({})",
                        created, tenant.getCode(), period);
                }
            } finally {
                TenantContext.clear();
            }
        }
    }

    private int generateForTenant(Long tenantId, YearMonth period) {
        String periodKey = period.format(PERIOD_FORMAT);
        int created = 0;

        for (RecurringFeePlan plan : recurringFeePlanRepository
            .findAllByTenantIdAndStatusOrderByCreatedAtDesc(tenantId, "ACTIVE")) {
            if (periodKey.equals(plan.getLastGeneratedPeriod())) {
                continue;
            }

            Fee fee = new Fee();
            fee.setStudentId(plan.getStudentId());
            fee.setTitle(plan.getTitle() + " — " + period.atDay(1).format(MONTH_LABEL));
            fee.setAmount(plan.getAmount());
            fee.setDueDate(resolveDueDate(period, plan.getDueDayOfMonth()));
            fee.setStatus("PENDING");
            feeRepository.save(fee);

            plan.setLastGeneratedPeriod(periodKey);
            recurringFeePlanRepository.save(plan);
            created++;
        }

        return created;
    }

    private List<Student> resolveTargets(Long tenantId, CreateRecurringFeePlanRequest request) {
        if (request.isApplyToAllStudents()) {
            List<Student> students = studentRepository.findAllByTenantIdAndStatus(tenantId, "ACTIVE");
            if (students.isEmpty()) {
                throw new ResourceNotFoundException("No active students found for recurring fee setup");
            }
            return students;
        }

        if (request.getStudentIds() != null && !request.getStudentIds().isEmpty()) {
            List<Student> students = new ArrayList<>();
            for (Long studentId : request.getStudentIds()) {
                Student student = studentRepository.findByIdAndTenantId(studentId, tenantId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
                if (!"ACTIVE".equals(student.getStatus())) {
                    throw new IllegalArgumentException("Student must be active");
                }
                students.add(student);
            }
            return students;
        }

        if (request.getStudentId() != null) {
            Student student = studentRepository.findByIdAndTenantId(request.getStudentId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", request.getStudentId()));
            if (!"ACTIVE".equals(student.getStatus())) {
                throw new IllegalArgumentException("Student must be active");
            }
            return List.of(student);
        }

        throw new IllegalArgumentException("Select at least one student when not applying to all students");
    }

    private LocalDate resolveDueDate(YearMonth period, int dueDayOfMonth) {
        int day = Math.min(Math.max(dueDayOfMonth, 1), period.lengthOfMonth());
        return period.atDay(day);
    }

    private RecurringFeePlanResponse toResponse(RecurringFeePlan plan) {
        String studentName = studentRepository
            .findByIdAndTenantId(plan.getStudentId(), plan.getTenantId())
            .map(Student::getName)
            .orElse(null);

        return RecurringFeePlanResponse.builder()
            .id(plan.getId())
            .studentId(plan.getStudentId())
            .studentName(studentName)
            .title(plan.getTitle())
            .amount(plan.getAmount())
            .dueDayOfMonth(plan.getDueDayOfMonth())
            .status(plan.getStatus())
            .lastGeneratedPeriod(plan.getLastGeneratedPeriod())
            .createdAt(plan.getCreatedAt())
            .build();
    }
}
