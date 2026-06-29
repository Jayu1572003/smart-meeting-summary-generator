package com.example.meetingsummary.service;

import com.example.meetingsummary.dto.MeetingResponse;
import com.example.meetingsummary.dto.MeetingSummaryRequest;
import com.example.meetingsummary.entity.ActionItem;
import com.example.meetingsummary.entity.Meeting;
import com.example.meetingsummary.exception.ResourceNotFoundException;
import com.example.meetingsummary.mapper.MeetingMapper;
import com.example.meetingsummary.repository.MeetingRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional
@Slf4j
public class MeetingService {

    private final MeetingRepository meetingRepository;
    private final GeminiService geminiService;
    private final MeetingMapper meetingMapper;
    private final ObjectMapper objectMapper;

    public MeetingService(MeetingRepository meetingRepository, 
                          GeminiService geminiService, 
                          MeetingMapper meetingMapper,
                          ObjectMapper objectMapper) {
        this.meetingRepository = meetingRepository;
        this.geminiService = geminiService;
        this.meetingMapper = meetingMapper;
        this.objectMapper = objectMapper;
    }

    public MeetingResponse summarizeMeeting(MeetingSummaryRequest request) {
        log.info("Summarizing meeting with title: {}", request.getTitle());
        
        // Generate summary from Gemini
        Map<String, Object> summaryMap = geminiService.generateSummary(request.getTranscript());
        
        Meeting meeting = meetingMapper.toEntity(request);
        mapJsonSummaryToEntity(summaryMap, meeting);
        
        Meeting savedMeeting = meetingRepository.save(meeting);
        log.info("Meeting successfully summarized and saved with ID: {}", savedMeeting.getId());
        
        return meetingMapper.toResponse(savedMeeting);
    }

    public MeetingResponse regenerateActionItems(Long meetingId) {
        log.info("Regenerating action items for meeting ID: {}", meetingId);
        Meeting meeting = getMeetingEntity(meetingId);
        
        List<ActionItem> actionItems = geminiService.regenerateActionItems(meeting.getTranscript());
        meeting.setActionItems(actionItems);
        
        Meeting updatedMeeting = meetingRepository.save(meeting);
        log.info("Action items successfully regenerated for meeting ID: {}", meetingId);
        return meetingMapper.toResponse(updatedMeeting);
    }

    public MeetingResponse regenerateDecisions(Long meetingId) {
        log.info("Regenerating decisions for meeting ID: {}", meetingId);
        Meeting meeting = getMeetingEntity(meetingId);
        
        List<String> decisions = geminiService.regenerateDecisions(meeting.getTranscript());
        meeting.setDecisions(decisions);
        
        Meeting updatedMeeting = meetingRepository.save(meeting);
        log.info("Decisions successfully regenerated for meeting ID: {}", meetingId);
        return meetingMapper.toResponse(updatedMeeting);
    }

    @Transactional(readOnly = true)
    public MeetingResponse getMeetingById(Long id) {
        log.info("Fetching meeting details for ID: {}", id);
        Meeting meeting = getMeetingEntity(id);
        return meetingMapper.toResponse(meeting);
    }

    public void deleteMeeting(Long id) {
        log.info("Deleting meeting with ID: {}", id);
        Meeting meeting = getMeetingEntity(id);
        meetingRepository.delete(meeting);
        log.info("Meeting with ID: {} deleted successfully", id);
    }

    @Transactional(readOnly = true)
    public Page<MeetingResponse> getMeetingsHistory(String search, Pageable pageable) {
        log.info("Fetching meeting history (search: '{}', pageable: {})", search, pageable);
        Page<Meeting> meetingsPage;
        
        if (search == null || search.trim().isEmpty()) {
            meetingsPage = meetingRepository.findAll(pageable);
        } else {
            meetingsPage = meetingRepository.searchMeetings(search.trim(), pageable);
        }
        
        return meetingsPage.map(meetingMapper::toResponse);
    }

    public MeetingResponse updateMeetingSummary(Long id, MeetingResponse updatedSummary) {
        log.info("Updating meeting summary manually for ID: {}", id);
        Meeting meeting = getMeetingEntity(id);
        
        meeting.setTitle(updatedSummary.getTitle());
        meeting.setAgenda(updatedSummary.getAgenda());
        meeting.setTopics(updatedSummary.getTopics());
        meeting.setDecisions(updatedSummary.getDecisions());
        meeting.setActionItems(updatedSummary.getActionItems());
        
        Meeting saved = meetingRepository.save(meeting);
        log.info("Meeting summary manually updated and saved for ID: {}", id);
        return meetingMapper.toResponse(saved);
    }

    private Meeting getMeetingEntity(Long id) {
        return meetingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting not found with ID: " + id));
    }

    private void mapJsonSummaryToEntity(Map<String, Object> jsonMap, Meeting meeting) {
        meeting.setAgenda((String) jsonMap.get("agenda"));
        
        try {
            List<String> topics = objectMapper.convertValue(jsonMap.get("topics"), new TypeReference<List<String>>() {});
            meeting.setTopics(topics != null ? topics : List.of());
        } catch (Exception e) {
            log.warn("Could not map topics, setting empty list", e);
            meeting.setTopics(List.of());
        }

        try {
            List<String> decisions = objectMapper.convertValue(jsonMap.get("decisions"), new TypeReference<List<String>>() {});
            meeting.setDecisions(decisions != null ? decisions : List.of());
        } catch (Exception e) {
            log.warn("Could not map decisions, setting empty list", e);
            meeting.setDecisions(List.of());
        }

        try {
            List<ActionItem> actionItems = objectMapper.convertValue(jsonMap.get("actionItems"), new TypeReference<List<ActionItem>>() {});
            meeting.setActionItems(actionItems != null ? actionItems : List.of());
        } catch (Exception e) {
            log.warn("Could not map actionItems, setting empty list", e);
            meeting.setActionItems(List.of());
        }
    }
}
