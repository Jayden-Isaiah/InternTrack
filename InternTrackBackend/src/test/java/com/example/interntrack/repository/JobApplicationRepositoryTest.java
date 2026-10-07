package com.example.interntrack.repository;

import com.example.interntrack.model.ApplicationStatus;
import com.example.interntrack.model.JobApplication;
import com.example.interntrack.model.Role;
import com.example.interntrack.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * @DataJpaTest ne charge que la couche JPA (pas Security, pas les controllers)
 * et remplace automatiquement la base configurée par une base H2 en mémoire.
 */
@DataJpaTest
@ActiveProfiles("test")
class JobApplicationRepositoryTest {

    @Autowired
    private JobApplicationRepository repository;

    @Autowired
    private UserRepository userRepository;

    @Test
    void findByUser_returnsOnlyThatUsersApplications() {
        User alice = userRepository.save(new User("alice@example.com", "hashed", "Alice", Role.USER));
        User bob = userRepository.save(new User("bob@example.com", "hashed", "Bob", Role.USER));

        repository.save(new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), alice));
        repository.save(new JobApplication("Globex", "Stagiaire QA", LocalDate.now(), bob));

        List<JobApplication> aliceApplications = repository.findByUser(alice);

        assertEquals(1, aliceApplications.size());
        assertEquals("Acme", aliceApplications.get(0).getCompanyName());
    }

    @Test
    void findByUserAndStatus_filtersCorrectly() {
        User alice = userRepository.save(new User("alice2@example.com", "hashed", "Alice", Role.USER));

        JobApplication app1 = new JobApplication("Acme", "Stagiaire dev", LocalDate.now(), alice);
        app1.setStatus(ApplicationStatus.INTERVIEW);
        repository.save(app1);

        JobApplication app2 = new JobApplication("Globex", "Stagiaire QA", LocalDate.now(), alice);
        app2.setStatus(ApplicationStatus.APPLIED);
        repository.save(app2);

        List<JobApplication> interviews = repository.findByUserAndStatus(alice, ApplicationStatus.INTERVIEW);

        assertEquals(1, interviews.size());
        assertEquals("Acme", interviews.get(0).getCompanyName());
    }
}
