package com.acadine.education.assessment.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "results")
@Getter
@Setter
public class ExamResult extends BaseTenantEntity {

    @Column(name = "test_id", nullable = false)
    private Long testId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "marks_obtained")
    private BigDecimal marksObtained;

    private String grade;

    private String remarks;

    @Column(nullable = false)
    private String status = "PENDING";

    @Column(name = "public_report_token", unique = true)
    private String publicReportToken;

    @Column(name = "answer_sheet_url")
    private String answerSheetUrl;
}
