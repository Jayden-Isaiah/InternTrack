package com.example.internsearch.service;

import com.example.internsearch.dto.JobApplicationRequest;
import com.example.internsearch.dto.JobApplicationResponse;
import com.example.internsearch.exception.ResourceNotFoundException;
import com.example.internsearch.model.ApplicationStatus;
import com.example.internsearch.model.JobApplication;
import com.example.internsearch.model.Role;
import com.example.internsearch.model.User;
import com.example.internsearch.repository.JobApplicationRepository;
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
