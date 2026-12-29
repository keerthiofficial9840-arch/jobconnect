package com.jobconnect.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jobconnect.Repository.InterviewRepository;
import com.jobconnect.Repository.JobApplicationRepository;
import com.jobconnect.Repository.UserRepository;
import com.jobconnect.dto.JobApplication;
import com.jobconnect.entity.Interview;
import com.jobconnect.entity.User;

@Service
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public InterviewService(
            InterviewRepository interviewRepository,
            JobApplicationRepository applicationRepository,
            UserRepository userRepository) {

        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    public Interview scheduleInterview(
            Long applicationId,
            Interview interview,
            String recruiterEmail) {

        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new RuntimeException("Recruiter not found"));

        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getJob().getRecruiter().getid()
                .equals(recruiter.getid())) {
            throw new RuntimeException("You cannot schedule this interview");
        }

        interview.setApplication(application);
        interview.setStatus("SCHEDULED");

        return interviewRepository.save(interview);
    }

    public List<Interview> getMyInterviews(String email, boolean recruiter) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (recruiter) {
            return interviewRepository
                    .findByApplicationJobRecruiterId(user.getid());
        }

        return interviewRepository
                .findByApplicationApplicantId(user.getid());
    }
    public Interview updateInterviewStatus(Long interviewId, String status, String recruiterEmail) {

    User recruiter = userRepository.findByEmail(recruiterEmail)
            .orElseThrow(() -> new RuntimeException("Recruiter not found"));

    Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new RuntimeException("Interview not found"));

    if (!interview.getApplication().getJob().getRecruiter().getid()
            .equals(recruiter.getid())) {
        throw new RuntimeException("You cannot update this interview");
    }

    interview.setStatus(status);

    return interviewRepository.save(interview);
}
}
