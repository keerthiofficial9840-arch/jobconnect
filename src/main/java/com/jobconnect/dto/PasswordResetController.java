
package com.jobconnect.dto;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jobconnect.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(originPatterns = {
    "http://localhost:3000",
    "http://localhost:5173",
    "https://keerthiofficial9840-arch.github.io",
    "https://*.vercel.app"
})
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {

        try {
            String email = request.get("email");

            passwordResetService.createResetToken(email);

            return ResponseEntity.ok(
                Map.of("message", "Password reset token generated. Check backend console.")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {

        try {
            String token = request.get("token");
            String newPassword = request.get("newPassword");

            if (token == null || token.isBlank() ||
                newPassword == null || newPassword.length() < 8) {
                return ResponseEntity.badRequest().body(
                    Map.of("message", "Valid token and password of at least 8 characters are required.")
                );
            }

            passwordResetService.resetPassword(token, newPassword);

            return ResponseEntity.ok(
                Map.of("message", "Password reset successful.")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }
}
