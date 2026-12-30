
package com.jobconnect.dto;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.jobconnect.Repository.UserRepository;
import com.jobconnect.entity.User;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get Profile
    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile(
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(profileResponse(user));
    }

    // Update Profile
    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        String fullname = request.get("fullname");
        String phone = request.get("phone");
        String location = request.get("location");

        if (fullname == null || fullname.isBlank() || fullname.length() > 100) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Full name (1-100 characters) is required")
            );
        }

        if (phone != null && phone.length() > 30) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Phone must be at most 30 characters")
            );
        }

        if (location != null && location.length() > 120) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Location must be at most 120 characters")
            );
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setfullname(fullname);
        user.setphone(phone);
        user.setLocation(location);

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(profileResponse(updatedUser));
    }

    // Resume Upload
    @PostMapping("/resume")
    public ResponseEntity<Map<String, String>> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Please select a PDF file")
            );
        }

        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Only PDF files are allowed")
            );
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Path uploadPath = Paths.get(
                System.getProperty("user.dir"),
                "uploads",
                "resumes"
        ).toAbsolutePath().normalize();

        Files.createDirectories(uploadPath);

        String fileName = UUID.randomUUID() + ".pdf";
        Path filePath = uploadPath.resolve(fileName);

        file.transferTo(filePath.toFile());

        user.setresumeUrl(filePath.toString());
        userRepository.save(user);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Resume uploaded successfully!");
        response.put("resumeUrl", filePath.toString());

        return ResponseEntity.ok(response);
    }

    // Profile Photo Upload
    @PostMapping("/profile-photo")
    public ResponseEntity<Map<String, String>> uploadProfilePhoto(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Please select a photo")
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Photo size must be below 5 MB")
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !(contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png"))) {

            return ResponseEntity.badRequest().body(
                Map.of("message", "Only JPG and PNG images are allowed")
            );
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Path uploadPath = Paths.get(
                System.getProperty("user.dir"),
                "uploads",
                "profile-photos"
        ).toAbsolutePath().normalize();

        Files.createDirectories(uploadPath);

        String extension = contentType.equalsIgnoreCase("image/png")
                ? ".png" : ".jpg";

        String fileName = UUID.randomUUID() + extension;
        Path filePath = uploadPath.resolve(fileName);

        file.transferTo(filePath.toFile());

        user.setProfilePhotoUrl(filePath.toString());
        userRepository.save(user);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Profile photo uploaded successfully!");
        response.put("profilePhotoUrl", "/api/users/profile-photo");

        return ResponseEntity.ok(response);
    }

    // Display Profile Photo
    @GetMapping("/profile-photo")
    public ResponseEntity<Resource> getProfilePhoto(
            Authentication authentication) throws IOException {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getProfilePhotoUrl() == null ||
                user.getProfilePhotoUrl().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        Path uploadPath = Paths.get(
                System.getProperty("user.dir"),
                "uploads",
                "profile-photos"
        ).toAbsolutePath().normalize();

        Path photoPath = Paths.get(user.getProfilePhotoUrl())
                .toAbsolutePath().normalize();

        if (!photoPath.startsWith(uploadPath) ||
                !Files.isRegularFile(photoPath)) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new UrlResource(photoPath.toUri());

        String contentType = Files.probeContentType(photoPath);

        MediaType mediaType = "image/png".equalsIgnoreCase(contentType)
                ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(resource);
    }

    // Get Users for Chat
@GetMapping
public ResponseEntity<List<Map<String, Object>>> getUsers(
        Authentication authentication) {

    User currentUser = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));

    List<Map<String, Object>> users = new ArrayList<>();

    for (User user : userRepository.findAll()) {
        if (!user.getid().equals(currentUser.getid())) {
            Map<String, Object> userData = new LinkedHashMap<>();
            userData.put("id", user.getid());
            userData.put("fullname", user.getfullname());
            userData.put("role", user.getrole());
            users.add(userData);
        }
    }

    return ResponseEntity.ok(users);
}

    // Profile Response
    private Map<String, Object> profileResponse(User user) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", user.getid());
        response.put("fullname", user.getfullname());
        response.put("email", user.getemail());
        response.put("phone", user.getphone());
        response.put("location", user.getLocation());
        response.put("role", user.getrole());

        response.put(
            "profilePhotoUrl",
            user.getProfilePhotoUrl() != null
                ? "/api/users/profile-photo"
                : null
        );

        return response;
    }
}
