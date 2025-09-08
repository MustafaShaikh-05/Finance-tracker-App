package com.myapp.finance_tracker.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.*;

@Service
public class MLService {

    private final String ML_URL = "http://localhost:5000/predict-category";

    public Map<String, Object> getCategoryWithSuggestions(String description) {
        RestTemplate restTemplate = new RestTemplate();

        Map<String, String> request = Map.of("description", description);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, String>> entity = new HttpEntity<>(request, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(ML_URL, entity, Map.class);
            System.out.println("ML RAW RESPONSE "+response.getBody());

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> body = response.getBody();

                // Body has { "predicted_category": ..., "top_categories": [...] }
                return body;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        // fallback
        return Map.of(
                "predicted_category", "Miscellaneous",
                "top_categories", List.of(Map.of("category", "Miscellaneous", "probability", 1.0))
        );
    }
}