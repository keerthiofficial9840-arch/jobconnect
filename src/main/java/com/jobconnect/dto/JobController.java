
package com.jobconnect.dto;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.jobconnect.JobService;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(originPatterns = {
        "http://localhost:3000",
        "http://localhost:5173",
        "https://keerthiofficial9840-arch.github.io",
        "https://*.vercel.app"
})
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    // Create Job
    @PostMapping
    public ResponseEntity<JobResponse> createJob(
            @RequestBody JobRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                jobService.createJob(request, authentication.getName())
        );
    }

    // Get All Jobs
    @GetMapping
    public ResponseEntity<List<JobResponse>> getAllJobs() {

        return ResponseEntity.ok(
                jobService.getAllJobs()
        );
    }

    // Get Logged-in Recruiter's Jobs
    @GetMapping("/my")
    public ResponseEntity<List<JobResponse>> getMyJobs(
            Authentication authentication)      {

        return ResponseEntity.ok(
                jobService.getMyJobs(authentication.getName())
        );
    }

    // Get Job By ID
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJobById(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                jobService.getJobById(id)
        );
    }

    // Search Jobs
    @GetMapping("/search")
    public ResponseEntity<List<JobResponse>> searchJobs(
            @RequestParam("keyword") String keyword) {

        return ResponseEntity.ok(
                jobService.searchJobs(keyword)
        );
    }

    // Delete Job
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteJob(
            @PathVariable("id") Long id,
            Authentication authentication) {

        jobService.deleteJob(id, authentication.getName());

        return ResponseEntity.ok(
                "Job deleted successfully"
        );
    }
}
