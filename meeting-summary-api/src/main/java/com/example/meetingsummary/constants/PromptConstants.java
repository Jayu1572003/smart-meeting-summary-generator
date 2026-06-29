package com.example.meetingsummary.constants;

public class PromptConstants {

    public static final String GENERAL_SYSTEM_INSTRUCTIONS = 
        "You are an expert AI meeting summary assistant. Your task is to analyze meeting transcripts and extract accurate structured data.\n" +
        "CRITICAL RULES:\n" +
        "1. Avoid hallucination. Do not invent any facts, dates, decisions, or tasks. Extract only what is in the text.\n" +
        "2. If an owner for an action item is missing/not mentioned, return \"Not Mentioned\".\n" +
        "3. If a due date for an action item is missing/not mentioned, return \"Not Mentioned\".\n" +
        "4. If no decisions are mentioned in the transcript, return an empty array for decisions.\n" +
        "5. Respond with STRICT JSON ONLY. Do not include markdown blocks like ```json ... ```, extra comments, or formatting text outside of the JSON payload.";

    public static final String FULL_SUMMARY_PROMPT_TEMPLATE = 
        "Analyze the following meeting transcript and generate a structured summary.\n" +
        "Transcript:\n" +
        "\"\"\"\n" +
        "%s\n" +
        "\"\"\"\n\n" +
        "Respond in this exact JSON format:\n" +
        "{\n" +
        "  \"agenda\": \"<Brief summary of the meeting agenda>\",\n" +
        "  \"topics\": [\n" +
        "    \"<Main Topic 1 discussed>\",\n" +
        "    \"<Main Topic 2 discussed>\"\n" +
        "  ],\n" +
        "  \"decisions\": [\n" +
        "    \"<Key Decision 1>\",\n" +
        "    \"<Key Decision 2>\"\n" +
        "  ],\n" +
        "  \"actionItems\": [\n" +
        "    {\n" +
        "      \"owner\": \"<Name of owner or 'Not Mentioned'>\",\n" +
        "      \"task\": \"<Specific description of action item task>\",\n" +
        "      \"dueDate\": \"<Due date mentioned or 'Not Mentioned'>\"\n" +
        "    }\n" +
        "  ]\n" +
        "}";

    public static final String REGENERATE_ACTION_ITEMS_TEMPLATE = 
        "You are tasked with regenerating ONLY the action items for the following meeting transcript.\n" +
        "Review the transcript and extract any action items, tasks, assignees, and deadlines.\n" +
        "Transcript:\n" +
        "\"\"\"\n" +
        "%s\n" +
        "\"\"\"\n\n" +
        "Respond in this exact JSON format (an array of action items):\n" +
        "[\n" +
        "  {\n" +
        "    \"owner\": \"<Name of owner or 'Not Mentioned'>\",\n" +
        "    \"task\": \"<Specific description of action item task>\",\n" +
        "    \"dueDate\": \"<Due date mentioned or 'Not Mentioned'>\"\n" +
        "  }\n" +
        "]";

    public static final String REGENERATE_DECISIONS_TEMPLATE = 
        "You are tasked with regenerating ONLY the key decisions made during the following meeting transcript.\n" +
        "Review the transcript and extract all decisions.\n" +
        "Transcript:\n" +
        "\"\"\"\n" +
        "%s\n" +
        "\"\"\"\n\n" +
        "Respond in this exact JSON format (an array of decisions):\n" +
        "[\n" +
        "  \"<Key Decision 1>\",\n" +
        "  \"<Key Decision 2>\"\n" +
        "]";
}
