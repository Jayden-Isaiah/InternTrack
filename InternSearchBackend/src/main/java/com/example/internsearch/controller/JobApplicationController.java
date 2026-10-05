package com.example.internsearch.controller;

import com.example.internsearch.dto.JobApplicationRequest;
import com.example.internsearch.dto.JobApplicationResponse;
import com.example.internsearch.model.ApplicationStatus;
import com.example.internsearch.model.User;
import com.example.internsearch.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    private final JobApplicationService service;

    public JobApplicationController(JobApplicationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<JobApplicationResponse> create(@Valid @RequestBody JobApplicationRequest request,
                                                           @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(service.create(request, currentUser));
    }

    @GetMapping
    public ResponseEntity<List<JobApplicationResponse>> getAll(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(service.getAllForUser(currentUser));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobApplicationResponse> getOne(@PathVariable Long id,
                                                           @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(service.getById(id, currentUser));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<JobApplicationResponse> updateStatus(@PathVariable Long id,
                                                                 @RequestParam ApplicationStatus status,
                                                                 @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(service.updateStatus(id, status, currentUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        service.delete(id, currentUser);
        return ResponseEntity.noContent().build();
    }
}
