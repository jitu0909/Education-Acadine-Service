-- Main teacher on batches is replaced by per-subject teachers (batch_subject_teachers).
UPDATE batches SET teacher_id = NULL WHERE teacher_id IS NOT NULL;
