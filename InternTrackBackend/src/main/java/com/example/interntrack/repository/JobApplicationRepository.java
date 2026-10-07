package com.example.interntrack.repository;

import com.example.interntrack.model.ApplicationStatus;
import com.example.interntrack.model.JobApplication;
import com.example.interntrack.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUser(User user);
    List<JobApplication> findByUserAndStatus(User user, ApplicationStatus status);
}
