package com.acadine.education.imports;

import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

final class SpreadsheetParser {

    private static final DataFormatter FORMATTER = new DataFormatter();

    private SpreadsheetParser() {
    }

    static List<Map<String, String>> parseRows(MultipartFile file) throws IOException {
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase(Locale.ROOT) : "";
        if (filename.endsWith(".csv")) {
            return parseCsv(file.getInputStream());
        }
        if (filename.endsWith(".xlsx")) {
            return parseExcel(new XSSFWorkbook(file.getInputStream()));
        }
        if (filename.endsWith(".xls")) {
            return parseExcel(new HSSFWorkbook(file.getInputStream()));
        }
        throw new IllegalArgumentException("Upload a CSV or Excel file (.csv, .xlsx, .xls)");
    }

    private static List<Map<String, String>> parseCsv(InputStream inputStream) throws IOException {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
            String headerLine = reader.readLine();
            if (headerLine == null) {
                return List.of();
            }
            List<String> headers = splitCsvLine(headerLine);
            List<Map<String, String>> rows = new ArrayList<>();
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.isBlank()) {
                    continue;
                }
                List<String> values = splitCsvLine(line);
                rows.add(toRow(headers, values));
            }
            return rows;
        }
    }

    private static List<String> splitCsvLine(String line) {
        List<String> parts = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (ch == '"') {
                inQuotes = !inQuotes;
            } else if (ch == ',' && !inQuotes) {
                parts.add(current.toString().trim());
                current.setLength(0);
            } else {
                current.append(ch);
            }
        }
        parts.add(current.toString().trim());
        return parts;
    }

    private static List<Map<String, String>> parseExcel(Workbook workbook) throws IOException {
        try (workbook) {
            Sheet sheet = workbook.getNumberOfSheets() > 0 ? workbook.getSheetAt(0) : null;
            if (sheet == null) {
                return List.of();
            }
            Row headerRow = sheet.getRow(sheet.getFirstRowNum());
            if (headerRow == null) {
                return List.of();
            }
            List<String> headers = readRow(headerRow);
            List<Map<String, String>> rows = new ArrayList<>();
            for (int i = sheet.getFirstRowNum() + 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null || isBlankRow(row)) {
                    continue;
                }
                rows.add(toRow(headers, readRow(row)));
            }
            return rows;
        }
    }

    private static List<String> readRow(Row row) {
        List<String> values = new ArrayList<>();
        int lastCell = Math.max(row.getLastCellNum(), (short) 0);
        for (int i = 0; i < lastCell; i++) {
            Cell cell = row.getCell(i);
            values.add(cell == null ? "" : FORMATTER.formatCellValue(cell).trim());
        }
        return values;
    }

    private static boolean isBlankRow(Row row) {
        for (int i = row.getFirstCellNum(); i < row.getLastCellNum(); i++) {
            Cell cell = row.getCell(i);
            if (cell != null && !FORMATTER.formatCellValue(cell).isBlank()) {
                return false;
            }
        }
        return true;
    }

    private static Map<String, String> toRow(List<String> headers, List<String> values) {
        Map<String, String> row = new LinkedHashMap<>();
        for (int i = 0; i < headers.size(); i++) {
            String key = normalizeHeader(headers.get(i));
            if (key.isEmpty()) {
                continue;
            }
            String value = i < values.size() ? values.get(i).trim() : "";
            row.put(key, value);
        }
        return row;
    }

    private static String normalizeHeader(String header) {
        return header == null ? "" : header.trim().toLowerCase(Locale.ROOT).replace(" ", "");
    }

    static String value(Map<String, String> row, String... keys) {
        for (String key : keys) {
            String normalized = normalizeHeader(key);
            if (row.containsKey(normalized) && !row.get(normalized).isBlank()) {
                return row.get(normalized).trim();
            }
        }
        return null;
    }
}
