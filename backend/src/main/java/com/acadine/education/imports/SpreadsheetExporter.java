package com.acadine.education.imports;

import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.teacher.dto.TeacherResponse;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/** Lightweight CSV exports — opens directly in Excel and works on Render free tier. */
public final class SpreadsheetExporter {

    private static final byte[] UTF8_BOM = new byte[] {(byte) 0xEF, (byte) 0xBB, (byte) 0xBF};

    private SpreadsheetExporter() {
    }

    public static byte[] exportStudents(List<StudentResponse> students) throws IOException {
        StringBuilder csv = new StringBuilder();
        appendRow(csv,
            "Name", "Mobile", "Parent Mobile", "Parent Email",
            "Batch", "Status", "Login Email", "Admission Date");
        for (StudentResponse student : students) {
            appendRow(csv,
                student.getName(),
                student.getMobile(),
                student.getParentMobile(),
                student.getParentEmail(),
                student.getBatchName(),
                student.getStatus(),
                student.getLoginEmail(),
                student.getAdmissionDate() != null ? student.getAdmissionDate().toString() : "");
        }
        return toCsvBytes(csv);
    }

    public static byte[] exportTeachers(List<TeacherResponse> teachers) throws IOException {
        StringBuilder csv = new StringBuilder();
        appendRow(csv, "Name", "Email", "Login Email", "Mobile", "Qualification", "Status");
        for (TeacherResponse teacher : teachers) {
            appendRow(csv,
                teacher.getName(),
                teacher.getEmail(),
                teacher.getLoginEmail(),
                teacher.getMobile(),
                teacher.getQualification(),
                teacher.getStatus());
        }
        return toCsvBytes(csv);
    }

    private static byte[] toCsvBytes(StringBuilder csv) {
        byte[] body = csv.toString().getBytes(StandardCharsets.UTF_8);
        byte[] file = new byte[UTF8_BOM.length + body.length];
        System.arraycopy(UTF8_BOM, 0, file, 0, UTF8_BOM.length);
        System.arraycopy(body, 0, file, UTF8_BOM.length, body.length);
        return file;
    }

    private static void appendRow(StringBuilder csv, String... values) {
        for (int i = 0; i < values.length; i++) {
            if (i > 0) {
                csv.append(',');
            }
            csv.append(escapeCsv(values[i]));
        }
        csv.append('\n');
    }

    private static String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
