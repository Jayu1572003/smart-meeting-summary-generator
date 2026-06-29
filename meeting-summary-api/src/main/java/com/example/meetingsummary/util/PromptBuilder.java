package com.example.meetingsummary.util;

import com.example.meetingsummary.constants.PromptConstants;

public class PromptBuilder {

    public static String buildFullSummary(String transcript) {
        return String.format(PromptConstants.FULL_SUMMARY_PROMPT_TEMPLATE, transcript);
    }

    public static String buildActionItems(String transcript) {
        return String.format(PromptConstants.REGENERATE_ACTION_ITEMS_TEMPLATE, transcript);
    }

    public static String buildDecisions(String transcript) {
        return String.format(PromptConstants.REGENERATE_DECISIONS_TEMPLATE, transcript);
    }

    public static String getSystemInstructions() {
        return PromptConstants.GENERAL_SYSTEM_INSTRUCTIONS;
    }
}
