package com.acadine.education.imports;

import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.teacher.dto.TeacherResponse;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertEquals;

class SpreadsheetExporterTest {

    @Test
    void exportsStudentsAndTeachersAsCsv() throws Exception {
        byte[] students = SpreadsheetExporter.exportStudents(List.of(
            StudentResponse.builder().name("Test, Student").status("INACTIVE").build()));
        byte[] teachers = SpreadsheetExporter.exportTeachers(List.of(
            TeacherResponse.builder().name("Test Teacher").status("ACTIVE").build()));

        String studentCsv = new String(students, StandardCharsets.UTF_8);
        String teacherCsv = new String(teachers, StandardCharsets.UTF_8);

        assertTrue(studentCsv.contains("Name,Mobile"));
        assertTrue(studentCsv.contains("\"Test, Student\""));
        assertTrue(teacherCsv.contains("Test Teacher"));
        assertEquals('\uFEFF', studentCsv.charAt(0));
    }
}
