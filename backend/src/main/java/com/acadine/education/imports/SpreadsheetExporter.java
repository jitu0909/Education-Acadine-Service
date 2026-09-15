package com.acadine.education.imports;

import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.teacher.dto.TeacherResponse;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

public final class SpreadsheetExporter {

    private SpreadsheetExporter() {
    }

    public static byte[] exportStudents(List<StudentResponse> students) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Students");
            String[] headers = {
                "Name", "Mobile", "Parent Mobile", "Parent Email",
                "Batch", "Status", "Login Email", "Admission Date"
            };
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                headerRow.createCell(i).setCellValue(headers[i]);
            }

            int rowIndex = 1;
            for (StudentResponse student : students) {
                Row row = sheet.createRow(rowIndex++);
                row.createCell(0).setCellValue(nullToEmpty(student.getName()));
                row.createCell(1).setCellValue(nullToEmpty(student.getMobile()));
                row.createCell(2).setCellValue(nullToEmpty(student.getParentMobile()));
                row.createCell(3).setCellValue(nullToEmpty(student.getParentEmail()));
                row.createCell(4).setCellValue(nullToEmpty(student.getBatchName()));
                row.createCell(5).setCellValue(nullToEmpty(student.getStatus()));
                row.createCell(6).setCellValue(nullToEmpty(student.getLoginEmail()));
                row.createCell(7).setCellValue(
                    student.getAdmissionDate() != null ? student.getAdmissionDate().toString() : "");
            }

            setColumnWidths(sheet, headers.length);

            workbook.write(out);
            return out.toByteArray();
        }
    }

    public static byte[] exportTeachers(List<TeacherResponse> teachers) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Teachers");
            String[] headers = {
                "Name", "Email", "Login Email", "Mobile", "Qualification", "Status"
            };
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                headerRow.createCell(i).setCellValue(headers[i]);
            }

            int rowIndex = 1;
            for (TeacherResponse teacher : teachers) {
                Row row = sheet.createRow(rowIndex++);
                row.createCell(0).setCellValue(nullToEmpty(teacher.getName()));
                row.createCell(1).setCellValue(nullToEmpty(teacher.getEmail()));
                row.createCell(2).setCellValue(nullToEmpty(teacher.getLoginEmail()));
                row.createCell(3).setCellValue(nullToEmpty(teacher.getMobile()));
                row.createCell(4).setCellValue(nullToEmpty(teacher.getQualification()));
                row.createCell(5).setCellValue(nullToEmpty(teacher.getStatus()));
            }

            setColumnWidths(sheet, headers.length);

            workbook.write(out);
            return out.toByteArray();
        }
    }

    /** Fixed widths avoid AWT/font calls that fail on headless Alpine (Render). */
    private static void setColumnWidths(Sheet sheet, int columnCount) {
        for (int i = 0; i < columnCount; i++) {
            sheet.setColumnWidth(i, 20 * 256);
        }
    }

    private static String nullToEmpty(String value) {
        return value != null ? value : "";
    }
}
