package com.acadine.education.fee;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.fee.dto.CreateFeeRequest;
import com.acadine.education.fee.dto.CreateRecurringFeePlanRequest;
import com.acadine.education.fee.dto.FeeResponse;
import com.acadine.education.fee.dto.GenerateMonthlyFeesResponse;
import com.acadine.education.fee.dto.PaymentResponse;
import com.acadine.education.fee.dto.RecordPaymentRequest;
import com.acadine.education.fee.dto.RecurringFeePlanResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fees")
@RequiredArgsConstructor
public class FeeController {

    private final FeeService feeService;
    private final RecurringFeeService recurringFeeService;

    @GetMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'STUDENT')")
    public ResponseEntity<ApiResponse<List<FeeResponse>>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long studentId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.ok(feeService.list(principal, studentId, status)));
    }

    @GetMapping("/recurring-plans")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<List<RecurringFeePlanResponse>>> listRecurringPlans() {
        return ResponseEntity.ok(ApiResponse.ok(recurringFeeService.listPlans()));
    }

    @PostMapping("/recurring-plans")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<List<RecurringFeePlanResponse>>> createRecurringPlans(
            @Valid @RequestBody CreateRecurringFeePlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(
                recurringFeeService.createPlans(request),
                "Monthly recurring fee plan saved"));
    }

    @PostMapping("/recurring-plans/generate")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<GenerateMonthlyFeesResponse>> generateMonthlyFees() {
        return ResponseEntity.ok(ApiResponse.ok(
            recurringFeeService.generateForCurrentTenant(java.time.YearMonth.now()),
            "Monthly fees generated"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'STUDENT')")
    public ResponseEntity<ApiResponse<FeeResponse>> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(feeService.getById(principal, id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<FeeResponse>> create(
            @Valid @RequestBody CreateFeeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(feeService.create(request), "Fee assigned"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<FeeResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody CreateFeeRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(feeService.update(id, request), "Fee updated"));
    }

    @PostMapping("/{id}/payments")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<FeeResponse>> recordPayment(
            @PathVariable Long id,
            @Valid @RequestBody RecordPaymentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
            feeService.recordPayment(id, request), "Payment recorded"));
    }

    @GetMapping("/{id}/payments")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'STUDENT')")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> listPayments(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(feeService.listPayments(principal, id)));
    }
}
