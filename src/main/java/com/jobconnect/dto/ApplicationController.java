
package com.jobconnect.dto;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.jobconnect.ApplicationService;
import com.jobconnect.entity.User;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(originPatterns = {
    "http://localhost:3000",
    "http://localhost:5173",
    "https://keerthiofficial9840-arch.github.io",
    "https://*.vercel.app"
})
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // Job Seeker applies for a job
    @PostMapping("/{jobId}")
    public ResponseEntity<ApplicationResponse> applyForJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        return ResponseEntity.ok(
                applicationService.applyForJob(
                        jobId, authentication.getName())
        );
    }

    // Get active applications
    @GetMapping("/my")
    public ResponseEntity<List<ApplicationResponse>> getMyApplications(
            Authentication authentication) {

        return ResponseEntity.ok(
                applicationService.getMyApplications(
                        authentication.getName())
        );
    }

    // Get archived applications
    @GetMapping("/archived")
    public ResponseEntity<List<ApplicationResponse>> getArchivedApplications(
            Authentication authentication) {

        return ResponseEntity.ok(
                applicationService.getArchivedApplications(
                        authentication.getName())
        );
    }

    // Archive an application
    @PutMapping("/{applicationId}/archive")
    public ResponseEntity<String> archiveApplication(
            @PathVariable Long applicationId,
            Authentication authentication) {

        applicationService.archiveApplication(
                applicationId, authentication.getName());

        return ResponseEntity.ok("Application archived successfully");
    }

    // Restore an application
    @PutMapping("/{applicationId}/restore")
    public ResponseEntity<String> restoreApplication(
            @PathVariable Long applicationId,
            Authentication authentication) {

        applicationService.restoreApplication(
                applicationId, authentication.getName());

        return ResponseEntity.ok("Application restored successfully");
    }

    // Recruiter views applications
    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<ApplicationResponse>> getApplicationsForJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        return ResponseEntity.ok(
                applicationService.getApplicationsForJob(
                        jobId, authentication.getName())
        );
    }

    // Recruiter accepts or rejects application
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestParam String status,
            Authentication authentication) {

        return ResponseEntity.ok(
                applicationService.updateApplicationStatus(
                        applicationId,
                        status.toUpperCase(),
                        authentication.getName())
        );
    }
// Recruiter downloads applicant resume

@GetMapping("/{applicationId}/resume")
public ResponseEntity<Resource> downloadResume(
        @PathVariable Long applicationId,
        Authentication authentication) throws IOException {

    JobApplication application =
            applicationService.getApplicationForResume(
                    applicationId, authentication.getName());

    User applicant = application.getApplicant();
    String resumeUrl = applicant.getresumeUrl();

    if (resumeUrl == null || resumeUrl.isBlank()) {
        return ResponseEntity.notFound().build();
    }

    Path uploadDirectory = Paths.get(
            System.getProperty("user.dir"),
            "uploads",
            "resumes"
    ).toAbsolutePath().normalize();

    Path resumePath = Paths.get(resumeUrl)
            .toAbsolutePath().normalize();

    if (!resumePath.startsWith(uploadDirectory)
            || !Files.isRegularFile(resumePath)) {
        return ResponseEntity.notFound().build();
    }

    Resource resource = new UrlResource(resumePath.toUri());

    return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"resume.pdf\""
            )
            .body(resource);
}

}
