package com.example.meetingsummary.service;

import com.example.meetingsummary.entity.ActionItem;
import com.example.meetingsummary.exception.GeminiApiException;
import com.example.meetingsummary.util.PromptBuilder;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public GeminiService(RestClient restClient, ObjectMapper objectMapper) {
        this.restClient = restClient;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> generateSummary(String transcript) {
        String prompt = PromptBuilder.buildFullSummary(transcript);
        String responseText = callGemini(prompt);
        try {
            log.debug("Gemini response text: {}", responseText);
            return objectMapper.readValue(responseText, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            log.error("Failed to parse Gemini response as JSON: {}", responseText, e);
            throw new GeminiApiException("Failed to parse AI response. Expected structured JSON summary.", e);
        }
    }

    public List<ActionItem> regenerateActionItems(String transcript) {
        String prompt = PromptBuilder.buildActionItems(transcript);
        String responseText = callGemini(prompt);
        try {
            log.debug("Gemini action items response: {}", responseText);
            return objectMapper.readValue(responseText, new TypeReference<List<ActionItem>>() {});
        } catch (Exception e) {
            log.error("Failed to parse regenerated action items as JSON: {}", responseText, e);
            throw new GeminiApiException("Failed to parse AI response. Expected JSON array of action items.", e);
        }
    }

    public List<String> regenerateDecisions(String transcript) {
        String prompt = PromptBuilder.buildDecisions(transcript);
        String responseText = callGemini(prompt);
        try {
            log.debug("Gemini decisions response: {}", responseText);
            return objectMapper.readValue(responseText, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            log.error("Failed to parse regenerated decisions as JSON: {}", responseText, e);
            throw new GeminiApiException("Failed to parse AI response. Expected JSON array of decisions.", e);
        }
    }

    private String callGemini(String prompt) {
        log.info("Sending request to Gemini API...");
        
        if (apiKey == null || apiKey.trim().isEmpty()) {
            log.error("Gemini API key is not configured");
            throw new GeminiApiException("Gemini API key is not configured. Please set the GEMINI_API_KEY environment variable.");
        }

        // Build the payload
        Map<String, Object> textPart = Map.of("text", prompt);
        Map<String, Object> contentPart = Map.of("parts", List.of(textPart));
        
        Map<String, Object> instructionPart = Map.of("text", PromptBuilder.getSystemInstructions());
        Map<String, Object> systemInstruction = Map.of("parts", List.of(instructionPart));

        Map<String, Object> generationConfig = Map.of("responseMimeType", "application/json");

        Map<String, Object> requestBody = Map.of(
            "contents", List.of(contentPart),
            "systemInstruction", systemInstruction,
            "generationConfig", generationConfig
        );

        try {
            String responseStr = restClient.post()
                    .uri(apiUrl + "?key=" + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            log.info("Gemini API call completed successfully.");
            
            JsonNode rootNode = objectMapper.readTree(responseStr);
            JsonNode candidatesNode = rootNode.path("candidates");
            if (candidatesNode.isArray() && !candidatesNode.isEmpty()) {
                JsonNode contentNode = candidatesNode.get(0).path("content");
                JsonNode partsNode = contentNode.path("parts");
                if (partsNode.isArray() && !partsNode.isEmpty()) {
                    return partsNode.get(0).path("text").asText();
                }
            }
            throw new GeminiApiException("Invalid response structure from Gemini API");

        } catch (Exception e) {
            log.error("Error calling Gemini API", e);
            throw new GeminiApiException("Error communicating with Gemini API: " + e.getMessage(), e);
        }
    }
}
