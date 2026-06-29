package com.example.meetingsummary.controller;

import com.example.meetingsummary.dto.MeetingResponse;
import com.example.meetingsummary.dto.MeetingSummaryRequest;
import com.example.meetingsummary.dto.RegenerateRequest;
import com.example.meetingsummary.service.MeetingService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/meeting")
@Slf4j
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    @PostMapping("/summarize")
    public ResponseEntity<MeetingResponse> summarizeMeeting(@Valid @RequestBody MeetingSummaryRequest request) {
        log.info("Received POST request to summarize meeting: {}", request.getTitle());
        MeetingResponse response = meetingService.summarizeMeeting(request);
        log.info("Successfully processed summarization for ID: {}", response.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/regenerate/action-items")
    public ResponseEntity<MeetingResponse> regenerateActionItems(@Valid @RequestBody RegenerateRequest request) {
        log.info("Received POST request to regenerate action items for ID: {}", request.getId());
        MeetingResponse response = meetingService.regenerateActionItems(request.getId());
        log.info("Successfully regenerated action items for ID: {}", response.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/regenerate/decisions")
    public ResponseEntity<MeetingResponse> regenerateDecisions(@Valid @RequestBody RegenerateRequest request) {
        log.info("Received POST request to regenerate decisions for ID: {}", request.getId());
        MeetingResponse response = meetingService.regenerateDecisions(request.getId());
        log.info("Successfully regenerated decisions for ID: {}", response.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Page<MeetingResponse>> getMeetingsHistory(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(value = "direction", defaultValue = "DESC") String direction) {
        
        log.info("Received GET request for meeting history. Search: '{}', Page: {}, Size: {}, SortBy: {}, Direction: {}", 
                search, page, size, sortBy, direction);
        
        Sort.Direction sortDirection = Sort.Direction.fromString(direction.toUpperCase());
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));
        
        Page<MeetingResponse> history = meetingService.getMeetingsHistory(search, pageable);
        log.info("Returning page {} of {} history records.", history.getNumber(), history.getTotalElements());
        return ResponseEntity.ok(history);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MeetingResponse> getMeetingById(@PathVariable("id") Long id) {
        log.info("Received GET request for meeting ID: {}", id);
        MeetingResponse response = meetingService.getMeetingById(id);
        log.info("Found meeting details for ID: {}", id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MeetingResponse> updateMeetingSummary(
            @PathVariable("id") Long id, 
            @Valid @RequestBody MeetingResponse updatedSummary) {
        log.info("Received PUT request to update meeting summary for ID: {}", id);
        MeetingResponse response = meetingService.updateMeetingSummary(id, updatedSummary);
        log.info("Successfully updated meeting summary for ID: {}", id);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable("id") Long id) {
        log.info("Received DELETE request for meeting ID: {}", id);
        meetingService.deleteMeeting(id);
        log.info("Successfully deleted meeting ID: {}", id);
        return ResponseEntity.noContent().build();
    }
}
