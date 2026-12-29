
package com.jobconnect.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.jobconnect.entity.Interview;

public class InterviewResponse {

    private final Long id;
    private final Long applicationId;
    private final String jobTitle;
    private final String companyName;
    private final String applicantName;
    private final LocalDate interviewDate;
    private final LocalTime interviewTime;
    private final String interviewType;
    private final String meetingLink;
    private final String location;
    private final String instructions;
    private final String status;

    public InterviewResponse(Interview interview) {
        this.id = interview.getId();
        this.applicationId = interview.getApplication().getId();
        this.jobTitle = interview.getApplication().getJob().getTitle();
        this.companyName = interview.getApplication().getJob().getCompany();
        this.applicantName = interview.getApplication().getApplicant().getfullname();
        this.interviewDate = interview.getInterviewDate().toLocalDate();
        this.interviewTime = interview.getInterviewTime();
        this.interviewType = interview.getInterviewType();
        this.meetingLink = interview.getMeetingLink();
        this.location = interview.getLocation();
        this.instructions = interview.getInstructions();
        this.status = interview.getStatus();
    }

    public Long getId() { return id; }
    public Long getApplicationId() { return applicationId; }
    public String getJobTitle() { return jobTitle; }
    public String getCompanyName() { return companyName; }
    public String getApplicantName() { return applicantName; }
    public LocalDate getInterviewDate() { return interviewDate; }
    public LocalTime getInterviewTime() { return interviewTime; }
    public String getInterviewType() { return interviewType; }
    public String getMeetingLink() { return meetingLink; }
    public String getLocation() { return location; }
    public String getInstructions() { return instructions; }
    public String getStatus() { return status; }
}
