package com.example.countryapp.controller;

import com.example.countryapp.dto.CountryDTO;
import com.example.countryapp.service.CountryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/countries")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173") // Default Vite dev server port
public class CountryController {

    private final CountryService countryService;

    @GetMapping
    public List<CountryDTO> getAllCountries() {
        return countryService.getAllCountries();
    }

    @GetMapping("/search")
    public List<CountryDTO> searchCountries(@RequestParam(required = false) String query) {
        return countryService.searchCountries(query);
    }
}
