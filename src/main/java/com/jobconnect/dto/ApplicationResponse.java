
package com.jobconnect.dto;

import java.time.LocalDateTime;

public class ApplicationResponse {

    private final Long id;
    private final Long jobId;
    private final String jobTitle;
    private final String company;
    private final String applicantName;
    private final String status;
    private final LocalDateTime appliedAt;

    public ApplicationResponse(
            Long id,
            Long jobId,
            String jobTitle,
            String company,
            String applicantName,
            String status,
            LocalDateTime appliedAt) {

        this.id = id;
        this.jobId = jobId;
        this.jobTitle = jobTitle;
        this.company = company;
        this.applicantName = applicantName;
        this.status = status;
        this.appliedAt = appliedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getJobId() {
        return jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public String getCompany() {
        return company;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }
}

