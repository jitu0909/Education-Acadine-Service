-- Phase 0: Core schema with tenant_id on every tenant-owned table

CREATE TABLE plans (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    price           DECIMAL(10, 2) NOT NULL DEFAULT 0,
    billing_cycle   VARCHAR(20) NOT NULL DEFAULT 'MONTHLY',
    max_students    INT NOT NULL DEFAULT 100,
    max_teachers    INT NOT NULL DEFAULT 10,
    features        JSONB DEFAULT '{}',
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tenants (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(255) NOT NULL,
    code                VARCHAR(20) NOT NULL UNIQUE,
    logo_url            VARCHAR(500),
    primary_color       VARCHAR(7) DEFAULT '#2563EB',
    email               VARCHAR(255),
    phone               VARCHAR(20),
    address             TEXT,
    status              VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    plan_id             BIGINT REFERENCES plans(id),
    subscription_status VARCHAR(20) NOT NULL DEFAULT 'TRIAL',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tenants_status ON tenants(status);
CREATE INDEX idx_tenants_plan_id ON tenants(plan_id);

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT REFERENCES tenants(id),
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    first_name      VARCHAR(100),
    last_name       VARCHAR(100),
    role            VARCHAR(30) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_tenant_email UNIQUE (tenant_id, email)
);

CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE TABLE refresh_tokens (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  VARCHAR(255) NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token_hash ON refresh_tokens(token_hash);

CREATE TABLE courses (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    status      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_courses_tenant_id ON courses(tenant_id);

CREATE TABLE subjects (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    course_id   BIGINT NOT NULL REFERENCES courses(id),
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    status      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subjects_tenant_id ON subjects(tenant_id);
CREATE INDEX idx_subjects_tenant_course ON subjects(tenant_id, course_id);

CREATE TABLE teachers (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    user_id         BIGINT REFERENCES users(id),
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255),
    mobile          VARCHAR(20),
    qualification   VARCHAR(255),
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_teachers_tenant_id ON teachers(tenant_id);

CREATE TABLE batches (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    course_id   BIGINT NOT NULL REFERENCES courses(id),
    teacher_id  BIGINT REFERENCES teachers(id),
    name        VARCHAR(255) NOT NULL,
    start_date  DATE,
    end_date    DATE,
    status      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_batches_tenant_id ON batches(tenant_id);
CREATE INDEX idx_batches_tenant_course ON batches(tenant_id, course_id);

CREATE TABLE students (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    user_id         BIGINT REFERENCES users(id),
    name            VARCHAR(255) NOT NULL,
    mobile          VARCHAR(20),
    parent_mobile   VARCHAR(20),
    batch_id        BIGINT REFERENCES batches(id),
    admission_date  DATE,
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_tenant_id ON students(tenant_id);
CREATE INDEX idx_students_tenant_batch ON students(tenant_id, batch_id);

CREATE TABLE batch_students (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    batch_id    BIGINT NOT NULL REFERENCES batches(id),
    student_id  BIGINT NOT NULL REFERENCES students(id),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT uq_batch_students UNIQUE (tenant_id, batch_id, student_id)
);

CREATE INDEX idx_batch_students_tenant_batch ON batch_students(tenant_id, batch_id);

CREATE TABLE attendance (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    batch_id    BIGINT NOT NULL REFERENCES batches(id),
    student_id  BIGINT NOT NULL REFERENCES students(id),
    date        DATE NOT NULL,
    status      VARCHAR(20) NOT NULL,
    marked_by   BIGINT REFERENCES users(id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_attendance UNIQUE (tenant_id, batch_id, student_id, date)
);

CREATE INDEX idx_attendance_tenant_batch_date ON attendance(tenant_id, batch_id, date);

CREATE TABLE study_material (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    course_id   BIGINT REFERENCES courses(id),
    subject_id  BIGINT REFERENCES subjects(id),
    batch_id    BIGINT REFERENCES batches(id),
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    file_url    VARCHAR(500),
    uploaded_by BIGINT REFERENCES users(id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_study_material_tenant_id ON study_material(tenant_id);

CREATE TABLE notices (
    id            BIGSERIAL PRIMARY KEY,
    tenant_id     BIGINT NOT NULL REFERENCES tenants(id),
    title         VARCHAR(255) NOT NULL,
    content       TEXT NOT NULL,
    batch_id      BIGINT REFERENCES batches(id),
    published_by  BIGINT REFERENCES users(id),
    published_at  TIMESTAMPTZ,
    status        VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notices_tenant_id ON notices(tenant_id);
CREATE INDEX idx_notices_tenant_batch ON notices(tenant_id, batch_id);

-- Seed default plans
INSERT INTO plans (name, price, billing_cycle, max_students, max_teachers, features, status) VALUES
('Starter', 999.00, 'MONTHLY', 100, 10, '{"attendance": true, "materials": true, "notices": true}', 'ACTIVE'),
('Growth', 1999.00, 'MONTHLY', 500, 25, '{"attendance": true, "materials": true, "notices": true, "reports": true}', 'ACTIVE'),
('Pro', 3999.00, 'MONTHLY', 1500, 50, '{"attendance": true, "materials": true, "notices": true, "reports": true, "tests": true}', 'ACTIVE');

-- Super admin is created by DataInitializer on first startup (superadmin@acadine.com / admin123)
