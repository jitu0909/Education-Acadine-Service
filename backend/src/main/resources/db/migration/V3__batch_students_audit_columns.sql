-- Align batch_students with BaseTenantEntity (created_at / updated_at audit columns)

ALTER TABLE batch_students
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE batch_students
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
