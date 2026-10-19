package com.example.interntrack.service;

import com.example.interntrack.dto.JobApplicationRequest;
import com.example.interntrack.dto.JobApplicationResponse;
import com.example.interntrack.exception.ResourceNotFoundException;
import com.example.interntrack.model.ApplicationStatus;
import com.example.interntrack.model.JobApplication;
import com.example.interntrack.model.User;
import com.example.interntrack.repository.JobApplicationRepository;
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

    /**
     * Remplace les champs de la candidature (sémantique de PUT).
     * Le statut est facultatif dans la requête : s'il est absent, on garde l'actuel.
     */
    public JobApplicationResponse update(Long id, JobApplicationRequest request, User currentUser) {
        JobApplication application = findOwnedOrThrow(id, currentUser);
        application.setCompanyName(request.getCompanyName());
        application.setPosition(request.getPosition());
        application.setAppliedDate(request.getAppliedDate());
        application.setNotes(request.getNotes());
        if (request.getStatus() != null) {
            application.setStatus(request.getStatus());
        }
        return toResponse(repository.save(application));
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