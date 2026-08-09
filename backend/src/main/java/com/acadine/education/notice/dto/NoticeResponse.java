package com.acadine.education.notice.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class NoticeResponse {

    private Long id;
    private String title;
    private String content;
    private Long batchId;
    private String batchName;
    private String status;
    private Instant publishedAt;
    private Instant createdAt;
}
