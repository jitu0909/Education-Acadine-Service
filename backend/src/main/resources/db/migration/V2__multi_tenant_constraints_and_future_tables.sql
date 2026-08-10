-- Multi-tenancy: composite parent keys + intra-tenant FK enforcement
-- Future-phase tenant-owned tables (schema only; APIs in later phases)

ALTER TABLE courses ADD CONSTRAINT uq_courses_tenant_id UNIQUE (tenant_id, id);
ALTER TABLE subjects ADD CONSTRAINT uq_subjects_tenant_id UNIQUE (tenant_id, id);
ALTER TABLE teachers ADD CONSTRAINT uq_teachers_tenant_id UNIQUE (tenant_id, id);
ALTER TABLE batches ADD CONSTRAINT uq_batches_tenant_id UNIQUE (tenant_id, id);
ALTER TABLE students ADD CONSTRAINT uq_students_tenant_id UNIQUE (tenant_id, id);

ALTER TABLE subjects DROP CONSTRAINT IF EXISTS subjects_course_id_fkey;
ALTER TABLE subjects ADD CONSTRAINT fk_subjects_tenant_course
    FOREIGN KEY (tenant_id, course_id) REFERENCES courses (tenant_id, id);

ALTER TABLE batches DROP CONSTRAINT IF EXISTS batches_course_id_fkey;
ALTER TABLE batches ADD CONSTRAINT fk_batches_tenant_course
    FOREIGN KEY (tenant_id, course_id) REFERENCES courses (tenant_id, id);

ALTER TABLE attendance DROP CONSTRAINT IF EXISTS attendance_batch_id_fkey;
ALTER TABLE attendance DROP CONSTRAINT IF EXISTS attendance_student_id_fkey;
ALTER TABLE attendance ADD CONSTRAINT fk_attendance_tenant_batch
    FOREIGN KEY (tenant_id, batch_id) REFERENCES batches (tenant_id, id);
ALTER TABLE attendance ADD CONSTRAINT fk_attendance_tenant_student
    FOREIGN KEY (tenant_id, student_id) REFERENCES students (tenant_id, id);

ALTER TABLE batch_students DROP CONSTRAINT IF EXISTS batch_students_batch_id_fkey;
ALTER TABLE batch_students DROP CONSTRAINT IF EXISTS batch_students_student_id_fkey;
ALTER TABLE batch_students ADD CONSTRAINT fk_batch_students_tenant_batch
    FOREIGN KEY (tenant_id, batch_id) REFERENCES batches (tenant_id, id);
ALTER TABLE batch_students ADD CONSTRAINT fk_batch_students_tenant_student
    FOREIGN KEY (tenant_id, student_id) REFERENCES students (tenant_id, id);

CREATE TABLE assignments (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    batch_id        BIGINT NOT NULL,
    subject_id      BIGINT,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    due_date        TIMESTAMPTZ,
    max_marks       DECIMAL(10, 2),
    status          VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_by      BIGINT REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_assignments_tenant_batch
        FOREIGN KEY (tenant_id, batch_id) REFERENCES batches (tenant_id, id),
    CONSTRAINT uq_assignments_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_assignments_tenant_batch ON assignments(tenant_id, batch_id);

CREATE TABLE tests (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    batch_id        BIGINT NOT NULL,
    subject_id      BIGINT,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    scheduled_at    TIMESTAMPTZ,
    duration_minutes INT,
    max_marks       DECIMAL(10, 2),
    status          VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_by      BIGINT REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_tests_tenant_batch
        FOREIGN KEY (tenant_id, batch_id) REFERENCES batches (tenant_id, id),
    CONSTRAINT uq_tests_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_tests_tenant_batch ON tests(tenant_id, batch_id);

CREATE TABLE results (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    test_id         BIGINT NOT NULL,
    student_id      BIGINT NOT NULL,
    marks_obtained  DECIMAL(10, 2),
    grade           VARCHAR(10),
    remarks         TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_results_tenant_test
        FOREIGN KEY (tenant_id, test_id) REFERENCES tests (tenant_id, id),
    CONSTRAINT fk_results_tenant_student
        FOREIGN KEY (tenant_id, student_id) REFERENCES students (tenant_id, id),
    CONSTRAINT uq_results_tenant_test_student UNIQUE (tenant_id, test_id, student_id),
    CONSTRAINT uq_results_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_results_tenant_test ON results(tenant_id, test_id);

CREATE TABLE fees (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    student_id      BIGINT NOT NULL,
    title           VARCHAR(255) NOT NULL,
    amount          DECIMAL(12, 2) NOT NULL,
    due_date        DATE,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_fees_tenant_student
        FOREIGN KEY (tenant_id, student_id) REFERENCES students (tenant_id, id),
    CONSTRAINT uq_fees_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_fees_tenant_student ON fees(tenant_id, student_id);

CREATE TABLE payments (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    fee_id          BIGINT NOT NULL,
    amount          DECIMAL(12, 2) NOT NULL,
    payment_method  VARCHAR(50),
    transaction_ref VARCHAR(100),
    paid_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status          VARCHAR(20) NOT NULL DEFAULT 'COMPLETED',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_payments_tenant_fee
        FOREIGN KEY (tenant_id, fee_id) REFERENCES fees (tenant_id, id),
    CONSTRAINT uq_payments_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_payments_tenant_fee ON payments(tenant_id, fee_id);
