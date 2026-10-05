package com.example.internsearch.repository;

import com.example.internsearch.model.ApplicationStatus;
import com.example.internsearch.model.JobApplication;
import com.example.internsearch.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUser(User user);
    List<JobApplication> findByUserAndStatus(User user, ApplicationStatus status);
}
