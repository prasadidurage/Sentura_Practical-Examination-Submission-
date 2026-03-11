package com.example.countryapp.service;

import com.example.countryapp.dto.CountryDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class CountryService {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String API_URL = "https://restcountries.com/v3.1/all";

    @Cacheable("countries")
    public List<CountryDTO> getAllCountries() {
        log.info("Fetching countries from external API...");
        try {
            List<Map<String, Object>> response = restTemplate.getForObject(API_URL, List.class);
            if (response == null) return new ArrayList<>();

            return response.stream()
                    .map(this::mapToDTO)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Error fetching countries: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private CountryDTO mapToDTO(Map<String, Object> map) {
        Map<String, Object> nameMap = (Map<String, Object>) map.get("name");
        List<String> capitalList = (List<String>) map.get("capital");
        Map<String, Object> flagsMap = (Map<String, Object>) map.get("flags");

        return CountryDTO.builder()
                .name(nameMap != null ? (String) nameMap.get("common") : "N/A")
                .capital(capitalList != null && !capitalList.isEmpty() ? capitalList.get(0) : "N/A")
                .region((String) map.get("region"))
                .population(map.get("population") != null ? Long.valueOf(map.get("population").toString()) : 0L)
                .flag(flagsMap != null ? (String) flagsMap.get("png") : "")
                .build();
    }

    public List<CountryDTO> searchCountries(String query) {
        if (query == null || query.isEmpty()) {
            return getAllCountries();
        }
        String lowerQuery = query.toLowerCase();
        return getAllCountries().stream()
                .filter(c -> c.getName().toLowerCase().contains(lowerQuery) ||
                             c.getRegion().toLowerCase().contains(lowerQuery) ||
                             c.getCapital().toLowerCase().contains(lowerQuery))
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "countries", allEntries = true)
    @Scheduled(fixedRate = 600000) // 10 minutes (10 * 60 * 1000)
    public void refreshCache() {
        log.info("Refreshing country cache...");
    }
}
