package com.example.meetingsummary.controller;

import com.example.meetingsummary.dto.MeetingResponse;
import com.example.meetingsummary.dto.MeetingSummaryRequest;
import com.example.meetingsummary.dto.RegenerateRequest;
import com.example.meetingsummary.service.MeetingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(MeetingController.class)
public class MeetingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private MeetingService meetingService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testSummarizeMeeting_ValidationFailed() throws Exception {
        MeetingSummaryRequest request = new MeetingSummaryRequest();
        request.setTitle(""); // Invalid empty title
        request.setTranscript("Short"); // Too short (min is 10)

        mockMvc.perform(post("/api/meeting/summarize")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation Failed"))
                .andExpect(jsonPath("$.details.title").exists())
                .andExpect(jsonPath("$.details.transcript").exists());

        verify(meetingService, never()).summarizeMeeting(any());
    }

    @Test
    void testSummarizeMeeting_Success() throws Exception {
        MeetingSummaryRequest request = new MeetingSummaryRequest();
        request.setTitle("Meeting title");
        request.setTranscript("Valid transcript with enough length for test.");

        MeetingResponse mockResponse = new MeetingResponse();
        mockResponse.setId(1L);
        mockResponse.setTitle("Meeting title");

        when(meetingService.summarizeMeeting(any(MeetingSummaryRequest.class))).thenReturn(mockResponse);

        mockMvc.perform(post("/api/meeting/summarize")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.title").value("Meeting title"));

        verify(meetingService, times(1)).summarizeMeeting(any(MeetingSummaryRequest.class));
    }

    @Test
    void testGetMeetingById_Success() throws Exception {
        Long id = 1L;
        MeetingResponse response = new MeetingResponse();
        response.setId(id);
        response.setTitle("Test Meeting");

        when(meetingService.getMeetingById(id)).thenReturn(response);

        mockMvc.perform(get("/api/meeting/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.title").value("Test Meeting"));

        verify(meetingService, times(1)).getMeetingById(id);
    }

    @Test
    void testDeleteMeeting_Success() throws Exception {
        Long id = 1L;
        doNothing().when(meetingService).deleteMeeting(id);

        mockMvc.perform(delete("/api/meeting/{id}", id))
                .andExpect(status().isNoContent());

        verify(meetingService, times(1)).deleteMeeting(id);
    }

    @Test
    void testRegenerateActionItems_Success() throws Exception {
        RegenerateRequest request = new RegenerateRequest();
        request.setId(1L);

        MeetingResponse mockResponse = new MeetingResponse();
        mockResponse.setId(1L);

        when(meetingService.regenerateActionItems(1L)).thenReturn(mockResponse);

        mockMvc.perform(post("/api/meeting/regenerate/action-items")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L));

        verify(meetingService, times(1)).regenerateActionItems(1L);
    }
}
