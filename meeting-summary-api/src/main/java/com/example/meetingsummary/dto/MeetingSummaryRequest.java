package com.example.meetingsummary.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MeetingSummaryRequest {

    @NotBlank(message = "Meeting Title is required")
    @Size(max = 255, message = "Meeting Title cannot exceed 255 characters")
    private String title;

    @NotBlank(message = "Transcript is required")
    @Size(min = 10, max = 50000, message = "Transcript must be between 10 and 50,000 characters")
    private String transcript;
}
