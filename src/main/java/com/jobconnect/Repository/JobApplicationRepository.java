
package com.jobconnect.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobconnect.dto.JobApplication;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByApplicantId(Long applicantId);

    List<JobApplication> findByApplicantIdAndArchivedTrue(Long applicantId);

List<JobApplication> findByApplicantIdAndArchivedFalse(Long applicantId);

    List<JobApplication> findByJobId(Long jobId);

    boolean existsByJobIdAndApplicantId(
            Long jobId, Long applicantId);

    Optional<JobApplication> findByIdAndJobRecruiterEmail(
            Long id, String recruiterEmail);
}
