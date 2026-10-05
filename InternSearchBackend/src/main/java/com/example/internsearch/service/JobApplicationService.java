package com.example.internsearch.service;

import com.example.internsearch.dto.JobApplicationRequest;
import com.example.internsearch.dto.JobApplicationResponse;
import com.example.internsearch.exception.ResourceNotFoundException;
import com.example.internsearch.model.ApplicationStatus;
import com.example.internsearch.model.JobApplication;
import com.example.internsearch.model.User;
import com.example.internsearch.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobApplicationService {

    private final JobApplicationRepository repository;

    public JobApplicationService(JobApplicationRepository repository) {
        this.repository = repository;
    }

    public JobApplicationResponse create(JobApplicationRequest request, User currentUser) {
        JobApplication application = new JobApplication(
                request.getCompanyName(),
                request.getPosition(),
                request.getAppliedDate(),
                currentUser
        );
        if (request.getStatus() != null) {
            application.setStatus(request.getStatus());
        }
        application.setNotes(request.getNotes());

        return toResponse(repository.save(application));
    }

    public List<JobApplicationResponse> getAllForUser(User currentUser) {
        return repository.findByUser(currentUser).stream()
                .map(this::toResponse)
                .toList();
    }

    public JobApplicationResponse getById(Long id, User currentUser) {
        return toResponse(findOwnedOrThrow(id, currentUser));
    }

    public JobApplicationResponse updateStatus(Long id, ApplicationStatus status, User currentUser) {
        JobApplication application = findOwnedOrThrow(id, currentUser);
        application.setStatus(status);
        return toResponse(repository.save(application));
    }

    public void delete(Long id, User currentUser) {
        repository.delete(findOwnedOrThrow(id, currentUser));
    }

    /**
     * Vérifie que la candidature appartient bien à l'utilisateur courant.
     * On renvoie 404 (et non 403) si ce n'est pas le cas : ça évite de révéler
     * à un utilisateur qu'une ressource appartenant à quelqu'un d'autre existe.
     */
    private JobApplication findOwnedOrThrow(Long id, User currentUser) {
        JobApplication application = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidature introuvable : " + id));

        if (!application.getUser().getId().equals(currentUser.getId())) {
            throw new ResourceNotFoundException("Candidature introuvable : " + id);
        }
        return application;
    }

    private JobApplicationResponse toResponse(JobApplication application) {
        return new JobApplicationResponse(
                application.getId(),
                application.getCompanyName(),
                application.getPosition(),
                application.getStatus(),
                application.getAppliedDate(),
                application.getNotes()
        );
    }
}
