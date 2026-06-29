package com.example.meetingsummary.mapper;

import com.example.meetingsummary.dto.MeetingResponse;
import com.example.meetingsummary.dto.MeetingSummaryRequest;
import com.example.meetingsummary.entity.Meeting;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
public class MeetingMapper {

    public MeetingResponse toResponse(Meeting meeting) {
        if (meeting == null) {
            return null;
        }
        MeetingResponse response = new MeetingResponse();
        response.setId(meeting.getId());
        response.setTitle(meeting.getTitle());
        response.setTranscript(meeting.getTranscript());
        response.setAgenda(meeting.getAgenda());
        response.setTopics(meeting.getTopics() != null ? new ArrayList<>(meeting.getTopics()) : new ArrayList<>());
        response.setDecisions(meeting.getDecisions() != null ? new ArrayList<>(meeting.getDecisions()) : new ArrayList<>());
        response.setActionItems(meeting.getActionItems() != null ? new ArrayList<>(meeting.getActionItems()) : new ArrayList<>());
        response.setCreatedAt(meeting.getCreatedAt());
        response.setUpdatedAt(meeting.getUpdatedAt());
        return response;
    }

    public Meeting toEntity(MeetingSummaryRequest request) {
        if (request == null) {
            return null;
        }
        Meeting meeting = new Meeting();
        meeting.setTitle(request.getTitle());
        meeting.setTranscript(request.getTranscript());
        return meeting;
    }
}
