
package com.zooi.zooi.backend.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String analyzeBug(String title, String description)
            throws Exception {

        String apiKey = System.getenv("GROQ_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                "Groq API key not found!"
            );
        }

        String prompt =
            "You are an expert software debugging assistant. " +
            "Analyze this bug report:\n\n" +
            "Title: " + title + "\n" +
            "Description: " + description + "\n\n" +
            "Provide the following:\n" +
            "1. Possible root causes\n" +
            "2. Explanation of the issue\n" +
            "3. Recommended debugging steps\n" +
            "4. Suggested solutions\n" +
            "5. Recommended severity and priority\n" +
            "Use simple, clear language.";

        Map<String, Object> requestBody = Map.of(
            "model", "openai/gpt-oss-120b",
            "messages", List.of(
                Map.of(
                    "role", "user",
                    "content", prompt
                )
            )
        );

        String jsonBody = mapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(
                "https://api.groq.com/openai/v1/chat/completions"
            ))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + apiKey)
            .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
            .build();

        HttpResponse<String> response = httpClient.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        if (response.statusCode() != 200) {
            throw new RuntimeException(
                "Groq API error. HTTP status: "
                + response.statusCode()
                + " | Details: "
                + response.body()
            );
        }

        JsonNode result = mapper.readTree(response.body());

        return result.path("choices")
            .path(0)
            .path("message")
            .path("content")
            .stringValue();
    }
}
