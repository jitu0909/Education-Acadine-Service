package com.acadine.education.payment.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.payment.entity.Payment;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface PaymentRepository extends TenantAwareRepository<Payment> {

    @Override
    default String getEntityName() {
        return "Payment";
    }

    List<Payment> findAllByTenantIdAndFeeIdOrderByPaidAtDesc(Long tenantId, Long feeId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.tenantId = :tenantId "
           + "AND p.feeId = :feeId AND p.status = 'COMPLETED'")
    BigDecimal sumCompletedAmountByTenantIdAndFeeId(
        @Param("tenantId") Long tenantId, @Param("feeId") Long feeId);
}
