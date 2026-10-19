package com.example.interntrack.service;

import com.example.interntrack.dto.JobApplicationRequest;
import com.example.interntrack.dto.JobApplicationResponse;
import com.example.interntrack.exception.ResourceNotFoundException;
import com.example.interntrack.model.ApplicationStatus;
import com.example.interntrack.model.JobApplication;
import com.example.interntrack.model.Role;
import com.example.interntrack.model.User;
import com.example.interntrack.repository.JobApplicationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {

    @Mock
    private JobApplicationRepository repository;

    private JobApplicationService service;

    private User owner;
    private User intruder;

    @BeforeEach
    void setUp() {
        service = new JobApplicationService(repository);
        owner = new User("owner@example.com", "hashed", "Owner", Role.USER);
        intruder = new User("intruder@example.com", "hashed", "Intruder", Role.USER);
        setId(owner, 1L);
        setId(intruder, 2L);
    }

    @Test
    void create_savesApplicationForCurrentUser() {
        JobApplicationRequest request = new JobApplicationRequest();
        request.setCompanyName("Acme");
        request.setPosition("Stagiaire dev");
        request.setAppliedDate(LocalDate.now());

        JobApplication saved = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), owner);
        setId(saved, 10L);
        when(repository.save(any(JobApplication.class))).thenReturn(saved);

        JobApplicationResponse response = service.create(request, owner);

        assertEquals("Acme", response.getCompanyName());
        verify(repository, times(1)).save(any(JobApplication.class));
    }

    @Test
    void getById_whenOwnedByAnotherUser_throwsNotFound() {
        JobApplication application = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), owner);
        setId(application, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(application));

        assertThrows(ResourceNotFoundException.class, () -> service.getById(10L, intruder));
    }

    @Test
    void updateStatus_whenOwner_updatesAndReturns() {
        JobApplication application = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), owner);
        setId(application, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(application));
        when(repository.save(any(JobApplication.class))).thenReturn(application);

        JobApplicationResponse response = service.updateStatus(10L, ApplicationStatus.INTERVIEW, owner);

        assertEquals(ApplicationStatus.INTERVIEW, response.getStatus());
    }

    @Test
    void update_whenOwner_replacesFields() {
        JobApplication application = new JobApplication("Acme", "Stagiaire dev", LocalDate.of(2026, 10, 1), owner);
        setId(application, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(application));
        when(repository.save(any(JobApplication.class))).thenAnswer(inv -> inv.getArgument(0));

        JobApplicationRequest request = new JobApplicationRequest();
        request.setCompanyName("Globex");
        request.setPosition("Stagiaire backend");
        request.setAppliedDate(LocalDate.of(2026, 10, 15));
        request.setStatus(ApplicationStatus.INTERVIEW);
        request.setNotes("Relancer vendredi");

        JobApplicationResponse response = service.update(10L, request, owner);

        assertEquals("Globex", response.getCompanyName());
        assertEquals("Stagiaire backend", response.getPosition());
        assertEquals(LocalDate.of(2026, 10, 15), response.getAppliedDate());
        assertEquals(ApplicationStatus.INTERVIEW, response.getStatus());
        assertEquals("Relancer vendredi", response.getNotes());
    }

    @Test
    void update_whenStatusMissing_keepsCurrentStatus() {
        JobApplication application = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), owner);
        application.setStatus(ApplicationStatus.OFFER);
        setId(application, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(application));
        when(repository.save(any(JobApplication.class))).thenAnswer(inv -> inv.getArgument(0));

        JobApplicationRequest request = new JobApplicationRequest();
        request.setCompanyName("Acme");
        request.setPosition("Stagiaire dev");
        request.setAppliedDate(LocalDate.now());

        JobApplicationResponse response = service.update(10L, request, owner);

        assertEquals(ApplicationStatus.OFFER, response.getStatus());
    }

    @Test
    void update_whenNotOwner_throwsNotFoundAndNeverSaves() {
        JobApplication application = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), owner);
        setId(application, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(application));

        JobApplicationRequest request = new JobApplicationRequest();
        request.setCompanyName("Piraté");
        request.setPosition("Piraté");
        request.setAppliedDate(LocalDate.now());

        assertThrows(ResourceNotFoundException.class, () -> service.update(10L, request, intruder));
        verify(repository, never()).save(any(JobApplication.class));
    }

    @Test
    void delete_whenNotOwner_throwsNotFoundAndNeverDeletes() {
        JobApplication application = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), owner);
        setId(application, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(application));

        assertThrows(ResourceNotFoundException.class, () -> service.delete(10L, intruder));
        verify(repository, never()).delete(any(JobApplication.class));
    }

    private void setId(Object entity, Long id) {
        try {
            Field field = entity.getClass().getDeclaredField("id");
            field.setAccessible(true);
            field.set(entity, id);
        } catch (ReflectiveOperationException e) {
            // Erreur uniquement possible si le champ "id" est renommé dans l'entité —
            // on la transforme en unchecked pour ne pas forcer "throws" sur chaque test.
            throw new RuntimeException("Impossible de fixer l'id par réflexion dans le test", e);
        }
    }
}