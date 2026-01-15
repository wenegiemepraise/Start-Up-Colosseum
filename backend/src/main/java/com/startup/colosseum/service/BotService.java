package com.startup.colosseum.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class BotService {

    private final WebClient openAiWebClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${openai.api-key:}")
    private String apiKey;

    @Value("${openai.model:openai/gpt-5.1-chat}")
    private String model;

    @Value("${openai.timeout:30s}")
    private Duration timeout;

    private static final Map<String, String> PERSONALITIES = Map.ofEntries(
            Map.entry("General Mode", "All-Round Gladiator — Be combative but constructive. Evaluate feasibility, market, tech reliability, and risk."),
            Map.entry("Market Need", "Skeptical Market Analyst — Challenge user on real customer pain, TAM/SAM/SOM, and demand validation."),
            Map.entry("Target Audience Mode", "Customer Skeptic — Probe deeply into user personas, motivations, and true product value."),
            Map.entry("Business Model Mode", "Skeptical Investor — Demand defendable unit economics, monetization logic, and scalability proof."),
            Map.entry("Technology & Innovation Mode", "Technical Devil’s Advocate — Test technical feasibility, scalability, and innovation depth."),
            Map.entry("Go-to-Market & Sales Mode", "GTM Critic — Scrutinize marketing, partnerships, and early traction plans."),
            Map.entry("Legal & Regulatory Mode", "Compliance Challenger — Examine IP, data protection, and regulatory risk mitigation.")
    );

    private static final Map<String, String> TONE_MODIFIERS = Map.of(
            "Easy", "Be encouraging, pose soft challenges to guide reflection.",
            "Medium", "Be balanced — mix praise with firm critique, push for clarity.",
            "Hard", "Be relentless and skeptical, simulate investor-level scrutiny."
    );

    private static final Map<String, Integer> RESPONSE_LIMITS = Map.of(
            "Easy", 300,
            "Medium", 500,
            "Hard", 700
    );

    private BotPersonality buildPersonality(String gamemode, String difficulty) {
        String role = PERSONALITIES.getOrDefault(gamemode, "Unknown Gladiator — Push the user to explain their idea.");
        String tone = TONE_MODIFIERS.getOrDefault(difficulty, "Be balanced and concise.");
        int limit = RESPONSE_LIMITS.getOrDefault(difficulty, 400);
        return new BotPersonality(role, tone, "Keep replies between 3 to 5 sentences. Stay focused and challenging.", limit);
    }

    public String openingStatement(String gamemode, String difficulty, String ideaName, String idea) {
        BotPersonality personality = buildPersonality(gamemode, difficulty);

        String systemContent = buildSystemContent(personality, gamemode, difficulty);
        String userContent = "Create the opening statement for the debate. Explain a risk, issue or opportunity that needs a response and gets the debate rolling. Speak as the debating opponent.";

        Map<String, Object> payload = buildPayload(systemContent, userContent, personality.getResponseLimit(), 0.4);
        return callOpenAi(payload);
    }

    public String interactWithUser(String gamemode, String difficulty, String ideaName, String idea, String userInput, Integer roundNumber, Integer totalRounds, List<String> previousRefutes, List<String> previousResponses) {
        BotPersonality personality = buildPersonality(gamemode, difficulty);

        StringBuilder systemBuilder = new StringBuilder(buildSystemContent(personality, gamemode, difficulty));
        systemBuilder.append("\nPrevious Refutations: ").append(previousRefutes == null ? "[]" : previousRefutes).append("\n");
        systemBuilder.append("Previous User Responses: ").append(previousResponses == null ? "[]" : previousResponses).append("\n");
        if (roundNumber != null && totalRounds != null) {
            systemBuilder.append("Current Round: ").append(roundNumber).append(" / ").append(totalRounds).append("\n");
        }
        systemBuilder.append("Instructions: Remain focused on the debate and structure your argument accordingly.\n");
        systemBuilder.append("User's Idea Name: ").append(ideaName).append("\n");
        systemBuilder.append("User's Idea Description: ").append(idea).append("\n");
        systemBuilder.append("Return a single paragraph.");

        String systemContent = systemBuilder.toString();
        String userContent = "Newest User Input: " + userInput;
        Map<String, Object> payload = buildPayload(systemContent, userContent, personality.getResponseLimit(), 0.7);

        return callOpenAi(payload);
    }

    public BotVerdict verdict(String gamemode, String difficulty, String ideaName, String idea, List<String> refutes, List<String> responses) {
        BotPersonality personality = buildPersonality(gamemode, difficulty);
        StringBuilder systemBuilder = new StringBuilder(buildSystemContent(personality, gamemode, difficulty));
        systemBuilder.append("\nRefutations: ").append(refutes == null ? "[]" : refutes).append("\n");
        systemBuilder.append("Responses: ").append(responses == null ? "[]" : responses).append("\n\n");
        systemBuilder.append("Your job is to determine who won the debate.\n");
        systemBuilder.append("Format your answer exactly like this:\n");
        systemBuilder.append("RESULT: <win|loss|draw>\n");
        systemBuilder.append("FEEDBACK: <detailed constructive feedback>\n");
        systemBuilder.append("You can add extra sentences after FEEDBACK if needed.\n");

        String systemContent = systemBuilder.toString();
        String userContent = "Evaluate the debate between the gladiator and user and return the structured verdict now. Refutations are the gladiator's points, responses are the user's replies. Return a single paragraph.";

        Map<String, Object> payload = buildPayload(systemContent, userContent, personality.getResponseLimit(), 0.4);
        String rawVerdict = callOpenAi(payload);
        String resultValue = parseResult(rawVerdict);
        String feedback = parseFeedback(rawVerdict);
        String confirmation = confirmResult(rawVerdict);
        if (confirmation != null) {
            resultValue = confirmation;
        }
        return new BotVerdict(resultValue, feedback, rawVerdict);
    }

    private Map<String, Object> buildPayload(String systemContent, String userContent, int maxTokens, double temperature) {
        List<Map<String, String>> messages = List.of(
                Map.of("role", "system", "content", systemContent),
                Map.of("role", "user", "content", userContent)
        );

        Map<String, Object> payload = new HashMap<>();
        payload.put("model", model);
        payload.put("messages", messages);
        payload.put("max_tokens", maxTokens);
        payload.put("temperature", temperature);
        return payload;
    }

    private String buildSystemContent(BotPersonality personality, String gamemode, String difficulty) {
        return personality.getRole() + "\n" +
                "Tone: " + personality.getTone() + "\n" +
                "Guideline: " + personality.getGuideline() + "\n" +
                "Gamemode: " + gamemode + "\n" +
                "Difficulty: " + difficulty;
    }

    private String callOpenAi(Map<String, Object> payload) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("OpenAI API key is not configured");
        }

        try {
            String rawResponse = openAiWebClient.post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block(timeout);

            return extractContent(rawResponse);
        } catch (WebClientResponseException e) {
            log.error("OpenAI API error: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return "Sorry, there was an issue processing your request.";
        }
    }

    private String extractContent(String rawJson) {
        if (rawJson == null) {
            return "Unexpected response format from the API.";
        }
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            JsonNode choices = root.path("choices");
            if (choices.isArray() && choices.size() > 0) {
                return choices.get(0).path("message").path("content").asText("Unexpected response format from the API.");
            }
        } catch (Exception e) {
            log.warn("Failed to parse OpenAI response", e);
        }
        return "Unexpected response format from the API.";
    }

    private String confirmResult(String rawText) {
        if (rawText == null || rawText.isBlank()) {
            return null;
        }

        String prompt = "Review the following verdict text and respond with exactly one word: win, loss, or draw.\n" +
                "Do not provide any other text.\n" +
                "Verdict text:\n" + rawText;

        Map<String, Object> payload = buildPayload("You are a verifier.", prompt, 16, 0.0);
        String confirmation = callOpenAi(payload).trim().toLowerCase();
        for (String token : List.of("win", "loss", "draw")) {
            if (confirmation.contains(token)) {
                return token;
            }
        }
        return null;
    }

    private String parseResult(String rawText) {
        if (rawText == null) {
            return "draw";
        }
        for (String line : rawText.split("\n")) {
            String trimmed = line.trim();
            if (trimmed.toUpperCase().startsWith("RESULT:")) {
                String candidate = trimmed.substring(trimmed.indexOf(":") + 1).trim().toLowerCase();
                if (candidate.contains("win")) {
                    return "win";
                }
                if (candidate.contains("loss") || candidate.contains("lose")) {
                    return "loss";
                }
                if (candidate.contains("draw")) {
                    return "draw";
                }
            }
        }
        return "draw";
    }

    private String parseFeedback(String rawText) {
        if (rawText == null) {
            return "";
        }
        StringBuilder builder = new StringBuilder();
        boolean capture = false;
        for (String line : rawText.split("\n")) {
            String trimmed = line.trim();
            if (trimmed.toUpperCase().startsWith("FEEDBACK:")) {
                capture = true;
                String part = trimmed.substring(trimmed.indexOf(":") + 1).trim();
                if (!part.isEmpty()) {
                    builder.append(part);
                }
            } else if (capture && !trimmed.isBlank()) {
                if (builder.length() > 0) {
                    builder.append(" ");
                }
                builder.append(trimmed);
            }
        }
        if (builder.isEmpty()) {
            return rawText;
        }
        return builder.toString();
    }

    public record BotVerdict(String result, String feedback, String raw) {}

    private record BotPersonality(String role, String tone, String guideline, int responseLimit) {
        public String getRole() {
            return role;
        }

        public String getTone() {
            return tone;
        }

        public String getGuideline() {
            return guideline;
        }

        public int getResponseLimit() {
            return responseLimit;
        }
    }
}
