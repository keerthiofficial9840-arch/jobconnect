package com.jobconnect.Security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.health.registry.HealthContributorRegistry;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.jobconnect.CustomUserDetailsService;
import com.jobconnect.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class HealthEndpointSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private HealthContributorRegistry healthContributorRegistry;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void healthEndpointIsPublicAndDatabaseIsUp() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        // The JWT filter must skip the health endpoint entirely.
        verifyNoInteractions(jwtService);
    }

    @Test
    void databaseHealthContributorIsActive() {
        // Actuator's db health indicator makes /actuator/health report DOWN (503)
        // whenever the database connection fails at runtime.
        assertThat(healthContributorRegistry.getContributor("db")).isNotNull();
    }

    @Test
    void healthEndpointIgnoresInvalidAuthorizationHeader() throws Exception {
        mockMvc.perform(get("/actuator/health")
                        .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        verifyNoInteractions(jwtService);
    }

    @Test
    void rootAndProtectedApisRequireAuthentication() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Authentication required"));

        mockMvc.perform(get("/api/users/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Authentication required"));

        mockMvc.perform(get("/api/jobs/my"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/jobs"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/applications/my"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void publicAuthAndJobListingAreNotBlocked() throws Exception {
        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk());

        // Invalid registration is rejected by validation (400), not security (401).
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullname\":\"A\",\"email\":\"bad\",\"password\":\"123\",\"role\":\"JOB_SEEKER\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void validJwtStillAuthenticatesProtectedEndpoints() throws Exception {
        String email = "jwt-security-test@example.com";
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullname\":\"Test Seeker\",\"email\":\"" + email
                                + "\",\"password\":\"strongpass123\",\"role\":\"JOB_SEEKER\"}"))
                .andExpect(status().isOk());

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        when(jwtService.extractUsername("valid-token")).thenReturn(email);
        when(jwtService.isTokenValid("valid-token", userDetails)).thenReturn(true);
        when(jwtService.generateToken(any(UserDetails.class))).thenReturn("valid-token");

        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }
}
