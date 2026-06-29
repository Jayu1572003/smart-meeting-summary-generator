package com.example.meetingsummary.repository;

import com.example.meetingsummary.entity.Meeting;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
public class MeetingRepositoryTest {

    @Autowired
    private MeetingRepository meetingRepository;

    @Test
    void testSearchMeetings_MatchTitle() {
        // Arrange
        Meeting meeting1 = new Meeting();
        meeting1.setTitle("Weekly Standup meeting");
        meeting1.setTranscript("Today we talked about project layout.");
        meetingRepository.save(meeting1);

        Meeting meeting2 = new Meeting();
        meeting2.setTitle("Monthly Review");
        meeting2.setTranscript("This is the transcript for review.");
        meetingRepository.save(meeting2);

        // Act
        Page<Meeting> result = meetingRepository.searchMeetings("weekly", PageRequest.of(0, 10));

        // Assert
        assertEquals(1, result.getTotalElements());
        assertEquals("Weekly Standup meeting", result.getContent().get(0).getTitle());
    }

    @Test
    void testSearchMeetings_MatchTranscript() {
        // Arrange
        Meeting meeting1 = new Meeting();
        meeting1.setTitle("Design Discussion");
        meeting1.setTranscript("We will adopt React and Spring Boot stack.");
        meetingRepository.save(meeting1);

        // Act
        Page<Meeting> result = meetingRepository.searchMeetings("react", PageRequest.of(0, 10));

        // Assert
        assertEquals(1, result.getTotalElements());
        assertEquals("Design Discussion", result.getContent().get(0).getTitle());
    }
}
