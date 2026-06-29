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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class MeetingServiceTest {

    @Mock
    private MeetingRepository meetingRepository;

    @Mock
    private GeminiService geminiService;

    @Mock
    private MeetingMapper meetingMapper;

    @Mock
    private ObjectMapper objectMapper;

    private MeetingService meetingService;

    @BeforeEach
    void setUp() {
        meetingService = new MeetingService(meetingRepository, geminiService, meetingMapper, objectMapper);
    }

    @Test
    void testSummarizeMeeting_Success() {
        // Arrange
        MeetingSummaryRequest request = new MeetingSummaryRequest();
        request.setTitle("Sprint Planning");
        request.setTranscript("We will work on tasks A and B.");

        Map<String, Object> mockSummary = new HashMap<>();
        mockSummary.put("agenda", "Sprint planning goals");
        mockSummary.put("topics", List.of("Sprint backlog"));
        mockSummary.put("decisions", List.of("Deliver task A"));
        mockSummary.put("actionItems", List.of(Map.of("owner", "Alice", "task", "Task A", "dueDate", "Friday")));

        Meeting meeting = new Meeting();
        meeting.setTitle(request.getTitle());
        meeting.setTranscript(request.getTranscript());

        Meeting savedMeeting = new Meeting();
        savedMeeting.setId(1L);
        savedMeeting.setTitle(request.getTitle());
        savedMeeting.setTranscript(request.getTranscript());
        savedMeeting.setAgenda("Sprint planning goals");
        savedMeeting.setTopics(List.of("Sprint backlog"));
        savedMeeting.setDecisions(List.of("Deliver task A"));
        savedMeeting.setActionItems(List.of(new ActionItem("Alice", "Task A", "Friday")));

        MeetingResponse expectedResponse = new MeetingResponse();
        expectedResponse.setId(1L);
        expectedResponse.setTitle(request.getTitle());
        expectedResponse.setAgenda("Sprint planning goals");

        when(geminiService.generateSummary(anyString())).thenReturn(mockSummary);
        when(meetingMapper.toEntity(any(MeetingSummaryRequest.class))).thenReturn(meeting);
        when(objectMapper.convertValue(eq(mockSummary.get("topics")), any(TypeReference.class))).thenReturn(List.of("Sprint backlog"));
        when(objectMapper.convertValue(eq(mockSummary.get("decisions")), any(TypeReference.class))).thenReturn(List.of("Deliver task A"));
        when(objectMapper.convertValue(eq(mockSummary.get("actionItems")), any(TypeReference.class))).thenReturn(List.of(new ActionItem("Alice", "Task A", "Friday")));
        when(meetingRepository.save(any(Meeting.class))).thenReturn(savedMeeting);
        when(meetingMapper.toResponse(any(Meeting.class))).thenReturn(expectedResponse);

        // Act
        MeetingResponse result = meetingService.summarizeMeeting(request);

        // Assert
        assertNotNull(result);
        assertEquals(expectedResponse.getId(), result.getId());
        assertEquals(expectedResponse.getTitle(), result.getTitle());
        verify(meetingRepository, times(1)).save(any(Meeting.class));
    }

    @Test
    void testRegenerateActionItems_Success() {
        // Arrange
        Long id = 1L;
        Meeting meeting = new Meeting();
        meeting.setId(id);
        meeting.setTranscript("Action: Bob to complete setup by Wednesday.");

        List<ActionItem> mockActionItems = List.of(new ActionItem("Bob", "Complete setup", "Wednesday"));
        MeetingResponse mockResponse = new MeetingResponse();
        mockResponse.setId(id);
        mockResponse.setActionItems(mockActionItems);

        when(meetingRepository.findById(id)).thenReturn(Optional.of(meeting));
        when(geminiService.regenerateActionItems(anyString())).thenReturn(mockActionItems);
        when(meetingRepository.save(any(Meeting.class))).thenReturn(meeting);
        when(meetingMapper.toResponse(any(Meeting.class))).thenReturn(mockResponse);

        // Act
        MeetingResponse result = meetingService.regenerateActionItems(id);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.getActionItems().size());
        assertEquals("Bob", result.getActionItems().get(0).getOwner());
        verify(meetingRepository, times(1)).save(meeting);
    }

    @Test
    void testGetMeetingById_NotFound() {
        // Arrange
        when(meetingRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> meetingService.getMeetingById(1L));
    }
}
