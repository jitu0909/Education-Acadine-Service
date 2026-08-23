package com.acadine.education.common.config;

import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.tenant.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("h2")
@Order(20)
@RequiredArgsConstructor
public class DevDemoBatchTimePatchInitializer implements ApplicationRunner {

    private final TenantRepository tenantRepository;
    private final BatchRepository batchRepository;

    @Override
    public void run(ApplicationArguments args) {
        tenantRepository.findByCode("EDVANTA-DEMO").ifPresent(tenant -> {
            batchRepository.findAllByTenantId(tenant.getId()).stream()
                .filter(batch -> "ACTIVE".equals(batch.getStatus()))
                .filter(batch -> batch.getClassStartTime() == null || batch.getClassStartTime().isBlank())
                .forEach(batch -> {
                    batch.setClassStartTime("08:00 AM");
                    batch.setClassEndTime("09:00 AM");
                    batchRepository.save(batch);
                    log.info("Demo batch class times patched for batch {}", batch.getName());
                });
        });
    }
}
