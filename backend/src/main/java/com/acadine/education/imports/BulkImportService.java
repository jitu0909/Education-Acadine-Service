package com.acadine.education.imports;

import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.imports.dto.BulkImportResponse;
import com.acadine.education.student.StudentService;
import com.acadine.education.student.dto.CreateStudentRequest;
import com.acadine.education.teacher.TeacherService;
import com.acadine.education.teacher.dto.CreateTeacherRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BulkImportService {

    private final StudentService studentService;
    private final TeacherService teacherService;
    private final BatchRepository batchRepository;

    @Transactional
    public BulkImportResponse importStudents(MultipartFile file) throws IOException {
        List<Map<String, String>> rows = SpreadsheetParser.parseRows(file);
        Map<String, Long> batchIdsByName = batchRepository.findAllForCurrentTenant().stream()
            .filter(b -> "ACTIVE".equals(b.getStatus()))
            .collect(java.util.stream.Collectors.toMap(
                b -> b.getName().trim().toLowerCase(Locale.ROOT),
                Batch::getId,
                (left, right) -> left));

        int imported = 0;
        int skipped = 0;
        List<String> errors = new ArrayList<>();

        for (int i = 0; i < rows.size(); i++) {
            Map<String, String> row = rows.get(i);
            int rowNum = i + 2;
            String name = SpreadsheetParser.value(row, "name", "studentname");
            if (name == null) {
                skipped++;
                errors.add("Row " + rowNum + ": name is required");
                continue;
            }

            try {
                CreateStudentRequest request = new CreateStudentRequest();
                request.setName(name);
                request.setMobile(SpreadsheetParser.value(row, "mobile", "phone"));
                request.setParentMobile(SpreadsheetParser.value(row, "parentmobile", "parentphone"));
                request.setParentEmail(SpreadsheetParser.value(row, "parentemail"));
                request.setEmail(SpreadsheetParser.value(row, "email", "loginemail"));
                request.setPassword(SpreadsheetParser.value(row, "password"));

                String batchName = SpreadsheetParser.value(row, "batch", "batchname");
                String batchIdRaw = SpreadsheetParser.value(row, "batchid");
                if (batchIdRaw != null) {
                    request.setBatchId(Long.parseLong(batchIdRaw));
                } else if (batchName != null) {
                    Long batchId = batchIdsByName.get(batchName.toLowerCase(Locale.ROOT));
                    if (batchId == null) {
                        throw new IllegalArgumentException("Unknown batch: " + batchName);
                    }
                    request.setBatchId(batchId);
                }

                if (request.getEmail() != null && !request.getEmail().isBlank()) {
                    request.setCreateLogin(true);
                }

                studentService.create(request);
                imported++;
            } catch (ConflictException | IllegalArgumentException ex) {
                skipped++;
                errors.add("Row " + rowNum + ": " + ex.getMessage());
            } catch (Exception ex) {
                skipped++;
                errors.add("Row " + rowNum + ": " + ex.getMessage());
            }
        }

        return BulkImportResponse.builder()
            .importedCount(imported)
            .skippedCount(skipped)
            .errors(errors.stream().limit(20).toList())
            .build();
    }

    @Transactional
    public BulkImportResponse importTeachers(MultipartFile file) throws IOException {
        List<Map<String, String>> rows = SpreadsheetParser.parseRows(file);
        int imported = 0;
        int skipped = 0;
        List<String> errors = new ArrayList<>();

        for (int i = 0; i < rows.size(); i++) {
            Map<String, String> row = rows.get(i);
            int rowNum = i + 2;
            String name = SpreadsheetParser.value(row, "name", "teachername");
            if (name == null) {
                skipped++;
                errors.add("Row " + rowNum + ": name is required");
                continue;
            }

            try {
                CreateTeacherRequest request = new CreateTeacherRequest();
                request.setName(name);
                request.setEmail(SpreadsheetParser.value(row, "email", "loginemail"));
                request.setMobile(SpreadsheetParser.value(row, "mobile", "phone"));
                request.setQualification(SpreadsheetParser.value(row, "qualification"));
                request.setPassword(SpreadsheetParser.value(row, "password"));

                if (request.getEmail() != null && !request.getEmail().isBlank()) {
                    request.setCreateLogin(true);
                }

                teacherService.create(request);
                imported++;
            } catch (ConflictException | IllegalArgumentException ex) {
                skipped++;
                errors.add("Row " + rowNum + ": " + ex.getMessage());
            } catch (Exception ex) {
                skipped++;
                errors.add("Row " + rowNum + ": " + ex.getMessage());
            }
        }

        return BulkImportResponse.builder()
            .importedCount(imported)
            .skippedCount(skipped)
            .errors(errors.stream().limit(20).toList())
            .build();
    }
}
