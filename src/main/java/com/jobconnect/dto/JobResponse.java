package com.jobconnect.dto;

import java.time.LocalDateTime;

public class JobResponse {

    private Long id;
    private String title;
    private String description;
    private String company;
    private String location;
    private String jobType;
    private String salary;
    private String recruiterName;
    private LocalDateTime postedAt;

    public JobResponse() {
    }

    public JobResponse(
            Long id,
            String title,
            String description,
            String company,
            String location,
            String jobType,
            String salary,
            String recruiterName,
            LocalDateTime postedAt) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.company = company;
        this.location = location;
        this.jobType = jobType;
        this.salary = salary;
        this.recruiterName = recruiterName;
        this.postedAt = postedAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getCompany() {
        return company;
    }

    public String getLocation() {
        return location;
    }

    public String getJobType() {
        return jobType;
    }

    public String getSalary() {
        return salary;
    }

    public String getRecruiterName() {
        return recruiterName;
    }

    public LocalDateTime getPostedAt() {
        return postedAt;
    }
}

