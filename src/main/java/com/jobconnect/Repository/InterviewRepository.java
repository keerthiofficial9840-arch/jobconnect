
package com.jobconnect.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobconnect.entity.Interview;

public interface InterviewRepository extends JpaRepository<Interview, Long> {

    List<Interview> findByApplicationApplicantId(Long applicantId);

    List<Interview> findByApplicationJobRecruiterId(Long recruiterId);
}
