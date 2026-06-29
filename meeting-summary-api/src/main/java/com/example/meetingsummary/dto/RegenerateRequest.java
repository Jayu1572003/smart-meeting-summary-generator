package com.example.meetingsummary.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RegenerateRequest {
    @NotNull(message = "Meeting ID is required")
    private Long id;
}
