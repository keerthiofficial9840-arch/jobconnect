
package com.jobconnect;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jobconnect.Repository.JobApplicationRepository;
import com.jobconnect.Repository.JobRepository;
import com.jobconnect.Repository.UserRepository;
import com.jobconnect.dto.ApplicationResponse;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.User;
import com.jobconnect.dto.JobApplication;

@Service
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    

    public ApplicationService(
            JobApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public ApplicationResponse applyForJob(
            Long jobId, String applicantEmail) {

                 User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
               
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (applicationRepository.existsByJobIdAndApplicantId(
                jobId, applicant.getid())) {
            throw new RuntimeException(
                    "You have already applied for this job");
        }

        JobApplication application = new JobApplication();
        application.setJob(job);
        application.setApplicant(applicant);
        application.setStatus("PENDING");

        JobApplication saved = applicationRepository.save(application);

        notificationService.createNotification(
                job.getRecruiter().getemail(),
                applicant.getfullname()
                        + " applied for your job: " + job.getTitle()
        );

        return convertToResponse(saved);
    }

    // Get active applications
    public List<ApplicationResponse> getMyApplications(
            String applicantEmail) {

        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return applicationRepository
                .findByApplicantIdAndArchivedFalse(applicant.getid())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get archived applications
    public List<ApplicationResponse> getArchivedApplications(
            String applicantEmail) {

        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return applicationRepository
                .findByApplicantIdAndArchivedTrue(applicant.getid())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Archive application
    public void archiveApplication(
            Long applicationId, String applicantEmail) {

        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getApplicant().getid().equals(applicant.getid())) {
            throw new RuntimeException(
                    "You cannot archive this application");
        }

        application.setArchived(true);
        applicationRepository.save(application);
    }

    // Restore application
    public void restoreApplication(
            Long applicationId, String applicantEmail) {

        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getApplicant().getid().equals(applicant.getid())) {
            throw new RuntimeException(
                    "You cannot restore this application");
        }

        application.setArchived(false);
        applicationRepository.save(application);
    }

    // Recruiter: Get applications for a job
    public List<ApplicationResponse> getApplicationsForJob(
            Long jobId, String recruiterEmail) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getRecruiter().getemail().equals(recruiterEmail)) {
            throw new RuntimeException(
                    "You cannot view these applications");
        }

        return applicationRepository.findByJobId(jobId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Resume access
    public JobApplication getApplicationForResume(
            Long applicationId, String recruiterEmail) {

        JobApplication application = applicationRepository
                .findById(applicationId)
                .orElseThrow(() ->
                        new RuntimeException("Application not found"));

        if (!application.getJob().getRecruiter().getemail()
                .equals(recruiterEmail)) {
            throw new RuntimeException(
                    "You cannot download this resume");
        }

        return application;
    }

    // Accept / Reject application
    public ApplicationResponse updateApplicationStatus(
            Long applicationId, String status, String recruiterEmail) {

        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new RuntimeException("Application not found"));

        if (!application.getJob().getRecruiter().getemail()
                .equals(recruiterEmail)) {
            throw new RuntimeException(
                    "You cannot update this application");
        }

        if (!status.equals("PENDING")
                && !status.equals("ACCEPTED")
                && !status.equals("REJECTED")) {
            throw new RuntimeException("Invalid application status");
        }

        application.setStatus(status);

        JobApplication updated = applicationRepository.save(application);

        if (status.equals("ACCEPTED") || status.equals("REJECTED")) {
            notificationService.createNotification(
                    application.getApplicant().getemail(),
                    "Your application for "
                            + application.getJob().getTitle()
                            + " was " + status.toLowerCase()
            );
        }

        return convertToResponse(updated);
    }

    // Convert Entity to Response
    private ApplicationResponse convertToResponse(
            JobApplication application) {

        return new ApplicationResponse(
                application.getId(),
                application.getJob().getId(),
                application.getJob().getTitle(),
                application.getJob().getCompany(),
                application.getApplicant().getfullname(),
                application.getStatus(),
                application.getAppliedAt()
        );
    }
}
