package com.acadine.education.imports;

import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.teacher.dto.TeacherResponse;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

class SpreadsheetExporterTest {

    @Test
    void exportsStudentsAndTeachersInHeadlessMode() throws Exception {
        System.setProperty("java.awt.headless", "true");

        byte[] students = SpreadsheetExporter.exportStudents(List.of(
            StudentResponse.builder().name("Test Student").status("INACTIVE").build()));
        byte[] teachers = SpreadsheetExporter.exportTeachers(List.of(
            TeacherResponse.builder().name("Test Teacher").status("ACTIVE").build()));

        assertTrue(students.length > 0);
        assertTrue(teachers.length > 0);
    }
}
