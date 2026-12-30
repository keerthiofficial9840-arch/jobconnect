
package com.jobconnect.dto;

import java.io.File;
import java.io.IOException;
import java.util.Optional;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.jobconnect.Repository.CompanyProfileRepository;
import com.jobconnect.Repository.UserRepository;
import com.jobconnect.entity.CompanyProfile;
import com.jobconnect.entity.User;

@RestController
@RequestMapping("/api/company-profile")
public class CompanyProfileController {

    private final CompanyProfileRepository companyProfileRepository;
    private final UserRepository userRepository;

    public CompanyProfileController(
            CompanyProfileRepository companyProfileRepository,
            UserRepository userRepository) {
        this.companyProfileRepository = companyProfileRepository;
        this.userRepository = userRepository;
    }

    private User getLoggedInUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public CompanyProfile getProfile(Authentication authentication) {
        User user = getLoggedInUser(authentication);

        return companyProfileRepository.findByRecruiterId(user.getid())
                .orElse(new CompanyProfile());
    }

    @PostMapping
    public CompanyProfile saveProfile(
            @RequestBody CompanyProfile profile,
            Authentication authentication) {

        if (profile.getCompanyName() != null &&
                profile.getCompanyName().length() > 200) {
            throw new IllegalArgumentException(
                    "Company name must be at most 200 characters");
        }

        if (profile.getAboutCompany() != null &&
                profile.getAboutCompany().length() > 2000) {
            throw new IllegalArgumentException(
                    "About company must be at most 2000 characters");
        }

        User user = getLoggedInUser(authentication);

        Optional<CompanyProfile> existing =
                companyProfileRepository.findByRecruiterId(user.getid());

        CompanyProfile company = existing.orElse(new CompanyProfile());

        company.setRecruiterId(user.getid());
        company.setCompanyName(profile.getCompanyName());
        company.setWebsite(profile.getWebsite());
        company.setLocation(profile.getLocation());
        company.setContactEmail(profile.getContactEmail());
        company.setPhone(profile.getPhone());
        company.setAboutCompany(profile.getAboutCompany());

        return companyProfileRepository.save(company);
    }

    @PostMapping("/logo")
    public CompanyProfile uploadLogo(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        User user = getLoggedInUser(authentication);

        if (file.isEmpty()) {
            throw new RuntimeException("Please select a logo");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.startsWith("image/")) {
            throw new RuntimeException("Only image files are allowed");
        }

        Optional<CompanyProfile> existing =
                companyProfileRepository.findByRecruiterId(user.getid());

        CompanyProfile company = existing.orElse(new CompanyProfile());

        company.setRecruiterId(user.getid());

        String uploadDir = System.getProperty("user.dir") + "/uploads/company-logos/";

        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String extension = "";

        String originalName = file.getOriginalFilename();
        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(originalName.lastIndexOf("."));
        }

        String fileName = UUID.randomUUID() + extension;

        file.transferTo(new File(directory, fileName));

        company.setCompanyLogoUrl("/uploads/company-logos/" + fileName);

        return companyProfileRepository.save(company);
    }
}
