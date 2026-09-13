ALTER TABLE attendance ADD COLUMN subject_id BIGINT;

UPDATE attendance a
SET subject_id = (
    SELECT MIN(s.id)
    FROM subjects s
    INNER JOIN batches b ON b.id = a.batch_id AND b.tenant_id = a.tenant_id
    WHERE s.course_id = b.course_id
      AND s.tenant_id = a.tenant_id
      AND s.status = 'ACTIVE'
)
WHERE a.subject_id IS NULL;

DELETE FROM attendance WHERE subject_id IS NULL;

ALTER TABLE attendance ALTER COLUMN subject_id SET NOT NULL;

ALTER TABLE attendance DROP CONSTRAINT IF EXISTS uq_attendance;
ALTER TABLE attendance ADD CONSTRAINT uq_attendance
    UNIQUE (tenant_id, batch_id, subject_id, student_id, date);

CREATE INDEX idx_attendance_tenant_batch_subject_date
    ON attendance(tenant_id, batch_id, subject_id, date);

ALTER TABLE attendance DROP CONSTRAINT IF EXISTS fk_attendance_tenant_subject;
ALTER TABLE attendance ADD CONSTRAINT fk_attendance_tenant_subject
    FOREIGN KEY (tenant_id, subject_id) REFERENCES subjects(tenant_id, id);
