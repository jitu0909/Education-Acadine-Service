CREATE TABLE assignment_submissions (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    assignment_id   BIGINT NOT NULL,
    student_id      BIGINT NOT NULL,
    content         TEXT,
    file_url        VARCHAR(500),
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    marks_obtained  DECIMAL(10, 2),
    feedback        TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_submissions_tenant_assignment
        FOREIGN KEY (tenant_id, assignment_id) REFERENCES assignments (tenant_id, id),
    CONSTRAINT fk_submissions_tenant_student
        FOREIGN KEY (tenant_id, student_id) REFERENCES students (tenant_id, id),
    CONSTRAINT uq_submissions_tenant_assignment_student UNIQUE (tenant_id, assignment_id, student_id),
    CONSTRAINT uq_submissions_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_submissions_tenant_assignment ON assignment_submissions(tenant_id, assignment_id);
