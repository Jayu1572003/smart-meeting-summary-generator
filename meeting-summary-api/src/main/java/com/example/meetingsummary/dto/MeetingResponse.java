package com.example.meetingsummary.dto;

import com.example.meetingsummary.entity.ActionItem;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class MeetingResponse {
    private Long id;
    private String title;
    private String transcript;
    private String agenda;
    private List<String> topics;
    private List<String> decisions;
    private List<ActionItem> actionItems;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
