package com.example.internsearch.dto;

import com.example.internsearch.model.ApplicationStatus;

import java.time.LocalDate;

public class JobApplicationResponse {

    private final Long id;
    private final String companyName;
    private final String position;
    private final ApplicationStatus status;
    private final LocalDate appliedDate;
    private final String notes;

    public JobApplicationResponse(Long id, String companyName, String position,
                                   ApplicationStatus status, LocalDate appliedDate, String notes) {
        this.id = id;
        this.companyName = companyName;
        this.position = position;
        this.status = status;
        this.appliedDate = appliedDate;
        this.notes = notes;
    }

    public Long getId() { return id; }
    public String getCompanyName() { return companyName; }
    public String getPosition() { return position; }
    public ApplicationStatus getStatus() { return status; }
    public LocalDate getAppliedDate() { return appliedDate; }
    public String getNotes() { return notes; }
}
