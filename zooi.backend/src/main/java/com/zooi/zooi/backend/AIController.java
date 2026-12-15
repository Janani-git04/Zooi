
package com.zooi.zooi.backend;

import com.zooi.zooi.backend.service.GeminiService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://radiant-beauty-production-7264a2d4.up.railway.app"
})
public class AIController {

    private final GeminiService geminiService;

    public AIController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/analyze")
    public Map<String, String> analyzeBug(
            @RequestBody Map<String, String> request) {

        try {
            String title = request.get("title");
            String description = request.get("description");

            if (title == null || description == null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Title and description are required"
                );
            }

            String analysis = geminiService.analyzeBug(
                title, description
            );

            return Map.of("analysis", analysis);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            e.printStackTrace();

            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "AI analysis failed. Please try again."
            );
        }
    }
}
