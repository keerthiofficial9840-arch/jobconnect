
package com.jobconnect.dto;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jobconnect.Repository.JobRepository;
import com.jobconnect.Repository.SavedJobRepository;
import com.jobconnect.Repository.UserRepository;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.SavedJob;
import com.jobconnect.entity.User;

@RestController
@RequestMapping("/api/saved-jobs")
@CrossOrigin(originPatterns = {
    "http://localhost:3000",
    "http://localhost:5173",
    "https://keerthiofficial9840-arch.github.io",
    "https://*.vercel.app"
})
public class SavedJobController {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public SavedJobController(
            SavedJobRepository savedJobRepository,
            JobRepository jobRepository,
            UserRepository userRepository) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/{jobId}")
    public ResponseEntity<?> saveJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (savedJobRepository.findByJobIdAndUserId(jobId, user.getid()).isPresent()) {
            return ResponseEntity.ok("Job already saved");
        }

        SavedJob savedJob = new SavedJob();
        savedJob.setJob(job);
        savedJob.setUser(user);

        savedJobRepository.save(savedJob);

        return ResponseEntity.ok("Job saved successfully");
    }

    @GetMapping("/my")
    public ResponseEntity<List<SavedJob>> getMySavedJobs(
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(
                savedJobRepository.findByUserId(user.getid())
        );
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<?> removeSavedJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        SavedJob savedJob = savedJobRepository
                .findByJobIdAndUserId(jobId, user.getid())
                .orElseThrow(() -> new RuntimeException("Saved job not found"));

        savedJobRepository.delete(savedJob);

        return ResponseEntity.ok("Saved job removed");
    }
}
