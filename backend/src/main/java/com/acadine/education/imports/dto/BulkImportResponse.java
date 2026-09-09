package com.acadine.education.imports.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class BulkImportResponse {
    private int importedCount;
    private int skippedCount;
    private List<String> errors;
}
