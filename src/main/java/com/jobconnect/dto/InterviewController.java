
package com.jobconnect.dto;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jobconnect.entity.Interview;
import com.jobconnect.service.InterviewService;

@RestController
@RequestMapping("/api/interviews")
@CrossOrigin(originPatterns = {
    "http://localhost:3000",
    "http://localhost:5173",
    "https://keerthiofficial9840-arch.github.io",
    "https://*.vercel.app"
})
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    // Recruiter schedules interview
    @PostMapping("/{applicationId}")
    public ResponseEntity<InterviewResponse> scheduleInterview(
            @PathVariable Long applicationId,
            @RequestBody Interview interview,
            Authentication authentication) {

        Interview saved = interviewService.scheduleInterview(
                applicationId,
                interview,
                authentication.getName()
        );

        return ResponseEntity.ok(new InterviewResponse(saved));
    }

    // Get logged-in user's interviews
    @GetMapping("/my")
    public ResponseEntity<List<InterviewResponse>> getMyInterviews(
            Authentication authentication) {

        boolean recruiter = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().contains("RECRUITER"));

        List<InterviewResponse> interviews =
                interviewService.getMyInterviews(
                        authentication.getName(),
                        recruiter
                ).stream()
                .map(InterviewResponse::new)
                .toList();

        return ResponseEntity.ok(interviews);
    }
    @PutMapping("/{interviewId}/status")
public ResponseEntity<InterviewResponse> updateInterviewStatus(
        @PathVariable Long interviewId,
        @RequestBody Map<String, String> request,
        Authentication authentication) {

    Interview updated = interviewService.updateInterviewStatus(
            interviewId,
            request.get("status"),
            authentication.getName()
    );

    return ResponseEntity.ok(new InterviewResponse(updated));
}
    
}
