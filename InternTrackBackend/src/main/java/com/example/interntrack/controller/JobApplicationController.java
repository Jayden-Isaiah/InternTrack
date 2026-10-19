package com.example.interntrack.controller;

import com.example.interntrack.dto.JobApplicationRequest;
import com.example.interntrack.dto.JobApplicationResponse;
import com.example.interntrack.model.ApplicationStatus;
import com.example.interntrack.model.User;
import com.example.interntrack.service.JobApplicationService;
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

    @PutMapping("/{id}")
    public ResponseEntity<JobApplicationResponse> update(@PathVariable Long id,
                                                           @Valid @RequestBody JobApplicationRequest request,
                                                           @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(service.update(id, request, currentUser));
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