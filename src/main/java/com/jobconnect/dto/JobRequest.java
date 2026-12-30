package com.jobconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class JobRequest {

    @NotBlank(message = "Job title is required")
    @Size(max = 200, message = "Job title must be at most 200 characters")
    private String title;

    @NotBlank(message = "Job description is required")
    @Size(max = 3000, message = "Job description must be at most 3000 characters")
    private String description;

    @Size(max = 200, message = "Company must be at most 200 characters")
    private String company;

    @Size(max = 200, message = "Location must be at most 200 characters")
    private String location;

    @Size(max = 100, message = "Job type must be at most 100 characters")
    private String jobType;

    @Size(max = 100, message = "Salary must be at most 100 characters")
    private String salary;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCompany() {
        return company;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getJobType() {
        return jobType;
    }

    public void setJobType(String jobType) {
        this.jobType = jobType;
    }

    public String getSalary() {
        return salary;
    }

    public void setSalary(String salary) {
        this.salary = salary;
    }
}
