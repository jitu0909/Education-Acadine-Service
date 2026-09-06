package com.acadine.education.fee;

import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.fee.dto.CreateFeeRequest;
import com.acadine.education.fee.dto.FeeResponse;
import com.acadine.education.fee.dto.FeeSummaryResponse;
import com.acadine.education.fee.dto.PaymentResponse;
import com.acadine.education.fee.dto.RecordPaymentRequest;
import com.acadine.education.fee.entity.Fee;
import com.acadine.education.fee.repository.FeeRepository;
import com.acadine.education.payment.entity.Payment;
import com.acadine.education.payment.repository.PaymentRepository;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FeeService {

    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final StudentRepository studentRepository;

    public List<FeeResponse> list(UserPrincipal principal, Long studentId, String status) {
        Long tenantId = feeRepository.requireTenantId();
        List<Fee> fees;

        if (principal.getRole() == UserRole.STUDENT) {
            if (principal.getStudentId() == null) {
                return List.of();
            }
            fees = feeRepository.findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(
                tenantId, principal.getStudentId());
        } else if (studentId != null) {
            fees = feeRepository.findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId);
        } else if (status != null && !status.isBlank()) {
            fees = feeRepository.findAllByTenantIdAndStatusOrderByDueDateAsc(tenantId, status.trim());
        } else {
            fees = feeRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId);
        }

        if (status != null && !status.isBlank() && principal.getRole() != UserRole.STUDENT && studentId != null) {
            fees = fees.stream().filter(f -> status.trim().equals(f.getStatus())).toList();
        }

        return fees.stream().map(this::toResponse).toList();
    }

    public FeeResponse getById(UserPrincipal principal, Long id) {
        Fee fee = feeRepository.getByIdForCurrentTenant(id);
        assertCanAccessFee(principal, fee);
        return toResponse(fee);
    }

    @Transactional
    public FeeResponse create(CreateFeeRequest request) {
        Long tenantId = feeRepository.requireTenantId();
        studentRepository.findByIdAndTenantId(request.getStudentId(), tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", request.getStudentId()));

        Fee fee = new Fee();
        fee.setStudentId(request.getStudentId());
        fee.setTitle(request.getTitle());
        fee.setAmount(request.getAmount());
        fee.setDueDate(request.getDueDate());
        fee.setStatus("PENDING");
        return toResponse(feeRepository.save(fee));
    }

    @Transactional
    public FeeResponse recordPayment(Long feeId, RecordPaymentRequest request) {
        Long tenantId = feeRepository.requireTenantId();
        Fee fee = feeRepository.getByIdForCurrentTenant(feeId);

        if ("PAID".equals(fee.getStatus())) {
            throw new ConflictException("This fee is already fully paid");
        }

        BigDecimal paidSoFar = paymentRepository.sumCompletedAmountByTenantIdAndFeeId(tenantId, feeId);
        BigDecimal balance = fee.getAmount().subtract(paidSoFar);
        if (request.getAmount().compareTo(balance) > 0) {
            throw new ConflictException("Payment amount exceeds balance due: " + balance);
        }

        Payment payment = new Payment();
        payment.setFeeId(feeId);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(
            request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH");
        payment.setTransactionRef(request.getTransactionRef());
        payment.setPaidAt(Instant.now());
        payment.setStatus("COMPLETED");
        paymentRepository.save(payment);

        BigDecimal newPaid = paidSoFar.add(request.getAmount());
        if (newPaid.compareTo(fee.getAmount()) >= 0) {
            fee.setStatus("PAID");
        } else {
            fee.setStatus("PARTIAL");
        }
        feeRepository.save(fee);

        return toResponse(fee);
    }

    public List<PaymentResponse> listPayments(UserPrincipal principal, Long feeId) {
        Fee fee = feeRepository.getByIdForCurrentTenant(feeId);
        assertCanAccessFee(principal, fee);
        Long tenantId = feeRepository.requireTenantId();
        return paymentRepository.findAllByTenantIdAndFeeIdOrderByPaidAtDesc(tenantId, feeId)
            .stream()
            .map(this::toPaymentResponse)
            .toList();
    }

    @Transactional
    public FeeResponse update(Long id, CreateFeeRequest request) {
        Long tenantId = feeRepository.requireTenantId();
        Fee fee = feeRepository.getByIdForCurrentTenant(id);
        if ("PAID".equals(fee.getStatus())) {
            throw new ConflictException("Paid fees cannot be edited");
        }
        studentRepository.findByIdAndTenantId(request.getStudentId(), tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", request.getStudentId()));
        fee.setStudentId(request.getStudentId());
        fee.setTitle(request.getTitle());
        fee.setAmount(request.getAmount());
        fee.setDueDate(request.getDueDate());
        return toResponse(feeRepository.save(fee));
    }

    public FeeSummaryResponse feeSummary() {
        Long tenantId = feeRepository.requireTenantId();
        LocalDate today = LocalDate.now();
        LocalDate soon = today.plusDays(5);
        long overdueCount = 0;
        BigDecimal overdueAmount = BigDecimal.ZERO;
        long dueSoonCount = 0;
        BigDecimal dueSoonAmount = BigDecimal.ZERO;
        List<String> overdueNames = new ArrayList<>();
        List<String> dueSoonNames = new ArrayList<>();

        for (Fee fee : feeRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId)) {
            if ("PAID".equals(fee.getStatus())) {
                continue;
            }
            BigDecimal paid = paymentRepository.sumCompletedAmountByTenantIdAndFeeId(tenantId, fee.getId());
            BigDecimal balance = fee.getAmount().subtract(paid);
            if (balance.compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }
            if (fee.getDueDate() != null && fee.getDueDate().isBefore(today)) {
                overdueCount++;
                overdueAmount = overdueAmount.add(balance);
                studentRepository.findByIdAndTenantId(fee.getStudentId(), tenantId)
                    .ifPresent(s -> overdueNames.add(s.getName()));
            } else if (fee.getDueDate() != null
                && !fee.getDueDate().isBefore(today)
                && !fee.getDueDate().isAfter(soon)) {
                dueSoonCount++;
                dueSoonAmount = dueSoonAmount.add(balance);
                studentRepository.findByIdAndTenantId(fee.getStudentId(), tenantId)
                    .ifPresent(s -> dueSoonNames.add(s.getName()));
            }
        }

        List<String> distinctOverdueNames = overdueNames.stream().distinct().limit(10).toList();
        List<String> distinctDueSoonNames = dueSoonNames.stream().distinct().limit(10).toList();

        String alertMessage = null;
        if (overdueCount > 0) {
            alertMessage = overdueCount + " overdue fee(s) totaling Rs "
                + overdueAmount.stripTrailingZeros().toPlainString();
            if (!distinctOverdueNames.isEmpty()) {
                alertMessage += " — Students: " + String.join(", ", distinctOverdueNames);
            }
        } else if (dueSoonCount > 0) {
            alertMessage = dueSoonCount + " fee(s) due within 5 days totaling Rs "
                + dueSoonAmount.stripTrailingZeros().toPlainString();
            if (!distinctDueSoonNames.isEmpty()) {
                alertMessage += " — Students: " + String.join(", ", distinctDueSoonNames);
            }
        }

        return FeeSummaryResponse.builder()
            .overdueCount(overdueCount)
            .overdueAmount(overdueAmount)
            .dueSoonCount(dueSoonCount)
            .dueSoonAmount(dueSoonAmount)
            .overdueStudentNames(distinctOverdueNames)
            .dueSoonStudentNames(distinctDueSoonNames)
            .alertMessage(alertMessage)
            .build();
    }

    public long countPendingFees() {
        return feeRepository.countByTenantIdAndStatus(feeRepository.requireTenantId(), "PENDING")
            + feeRepository.countByTenantIdAndStatus(feeRepository.requireTenantId(), "PARTIAL");
    }

    public BigDecimal totalPendingBalance() {
        Long tenantId = feeRepository.requireTenantId();
        return feeRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId).stream()
            .filter(f -> "PENDING".equals(f.getStatus()) || "PARTIAL".equals(f.getStatus()))
            .map(f -> {
                BigDecimal paid = paymentRepository.sumCompletedAmountByTenantIdAndFeeId(tenantId, f.getId());
                return f.getAmount().subtract(paid);
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public long countPendingFeesForStudent(Long studentId) {
        if (studentId == null) {
            return 0;
        }
        Long tenantId = feeRepository.requireTenantId();
        return feeRepository.findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId).stream()
            .filter(f -> "PENDING".equals(f.getStatus()) || "PARTIAL".equals(f.getStatus()))
            .count();
    }

    public BigDecimal pendingBalanceForStudent(Long studentId) {
        if (studentId == null) {
            return BigDecimal.ZERO;
        }
        Long tenantId = feeRepository.requireTenantId();
        return feeRepository.findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId).stream()
            .filter(f -> "PENDING".equals(f.getStatus()) || "PARTIAL".equals(f.getStatus()))
            .map(f -> {
                BigDecimal paid = paymentRepository.sumCompletedAmountByTenantIdAndFeeId(tenantId, f.getId());
                return f.getAmount().subtract(paid);
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void assertCanAccessFee(UserPrincipal principal, Fee fee) {
        if (principal.getRole() == UserRole.STUDENT) {
            if (principal.getStudentId() == null
                || !principal.getStudentId().equals(fee.getStudentId())) {
                throw new AccessDeniedException("You do not have access to this fee");
            }
        }
    }

    private FeeResponse toResponse(Fee fee) {
        Long tenantId = fee.getTenantId();
        String studentName = studentRepository.findByIdAndTenantId(fee.getStudentId(), tenantId)
            .map(Student::getName)
            .orElse(null);
        BigDecimal paidAmount = paymentRepository.sumCompletedAmountByTenantIdAndFeeId(tenantId, fee.getId());
        BigDecimal balanceDue = fee.getAmount().subtract(paidAmount);
        if (balanceDue.compareTo(BigDecimal.ZERO) < 0) {
            balanceDue = BigDecimal.ZERO;
        }
        LocalDate today = LocalDate.now();
        boolean overdue = fee.getDueDate() != null
            && fee.getDueDate().isBefore(today)
            && !"PAID".equals(fee.getStatus())
            && balanceDue.compareTo(BigDecimal.ZERO) > 0;
        boolean dueSoon = fee.getDueDate() != null
            && !fee.getDueDate().isBefore(today)
            && !fee.getDueDate().isAfter(today.plusDays(5))
            && !"PAID".equals(fee.getStatus())
            && balanceDue.compareTo(BigDecimal.ZERO) > 0;

        return FeeResponse.builder()
            .id(fee.getId())
            .studentId(fee.getStudentId())
            .studentName(studentName)
            .title(fee.getTitle())
            .amount(fee.getAmount())
            .paidAmount(paidAmount)
            .balanceDue(balanceDue)
            .dueDate(fee.getDueDate())
            .status(fee.getStatus())
            .createdAt(fee.getCreatedAt())
            .overdue(overdue)
            .dueSoon(dueSoon)
            .build();
    }

    private PaymentResponse toPaymentResponse(Payment payment) {
        return PaymentResponse.builder()
            .id(payment.getId())
            .feeId(payment.getFeeId())
            .amount(payment.getAmount())
            .paymentMethod(payment.getPaymentMethod())
            .transactionRef(payment.getTransactionRef())
            .paidAt(payment.getPaidAt())
            .status(payment.getStatus())
            .build();
    }
}
