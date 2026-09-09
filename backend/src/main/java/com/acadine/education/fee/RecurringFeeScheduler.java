package com.acadine.education.fee;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.YearMonth;

@Component
@RequiredArgsConstructor
@Slf4j
public class RecurringFeeScheduler {

    private final RecurringFeeService recurringFeeService;

    /** Generate monthly fees on the 1st of each month for all institutes. */
    @Scheduled(cron = "0 0 6 1 * *")
    public void generateMonthlyFeesOnSchedule() {
        YearMonth period = YearMonth.from(LocalDate.now());
        log.info("Running scheduled recurring fee generation for {}", period);
        recurringFeeService.generateForAllTenants(period);
    }
}
