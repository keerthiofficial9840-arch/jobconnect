
package com.jobconnect;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jobconnect.Repository.JobRepository;
import com.jobconnect.Repository.UserRepository;
import com.jobconnect.dto.JobRequest;
import com.jobconnect.dto.JobResponse;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.User;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobService(
            JobRepository jobRepository,
            UserRepository userRepository) {

        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    // Create a new job
    public JobResponse createJob(JobRequest request, String recruiterEmail) {

        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new RuntimeException("Recruiter not found"));

        Job job = new Job();

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setJobType(request.getJobType());
        job.setSalary(request.getSalary());
        job.setRecruiter(recruiter);

        Job savedJob = jobRepository.save(job);

        return convertToResponse(savedJob);
    }

    // Get all jobs
    public List<JobResponse> getAllJobs() {

        return jobRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get jobs posted by logged-in recruiter
    public List<JobResponse> getMyJobs(String recruiterEmail) {

        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new RuntimeException("Recruiter not found"));

        return jobRepository.findByRecruiterId(recruiter.getid())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get job by ID
    public JobResponse getJobById(Long id) {

        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        return convertToResponse(job);
    }

    // Search jobs by title
    public List<JobResponse> searchJobs(String keyword) {

        return jobRepository.findByTitleContainingIgnoreCase(keyword)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Delete job
    public void deleteJob(Long id, String recruiterEmail) {

        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getRecruiter().getemail().equals(recruiterEmail)) {
            throw new RuntimeException("You cannot delete this job");
        }

        jobRepository.delete(job);
    }

    // Convert Job entity to JobResponse
    private JobResponse convertToResponse(Job job) {

        return new JobResponse(
                job.getId(),
                job.getTitle(),
                job.getDescription(),
                job.getCompany(),
                job.getLocation(),
                job.getJobType(),
                job.getSalary(),
                job.getRecruiter().getfullname(),
                job.getPostedAt()
        );
    }
}
