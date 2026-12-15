
package com.zooi.zooi.backend.auth;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        try {
            authService.register(
                request.getName(),
                request.getEmail(),
                request.getPassword()
            );

            return ResponseEntity.ok(
                "Account created successfully!"
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpSession session) {

        try {
            User user = authService.login(
                request.getEmail(),
                request.getPassword()
            );

            // Regenerate session after successful login
            session.invalidate();
            HttpSession newSession = httpRequest.getSession(true);

            // Create Spring Security authentication
            CustomUserDetails userDetails =
                new CustomUserDetails(user);

            Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                    userDetails,
                    null,
                    userDetails.getAuthorities()
                );

            SecurityContext securityContext =
                SecurityContextHolder.createEmptyContext();

            securityContext.setAuthentication(authentication);
            SecurityContextHolder.setContext(securityContext);

            // Save authentication in session
            newSession.setAttribute(
                "SPRING_SECURITY_CONTEXT",
                securityContext
            );

            // Save existing Zooi session information
            newSession.setAttribute("userId", user.getId());
            newSession.setAttribute("userName", user.getName());
            newSession.setAttribute("userRole", user.getRole());
            newSession.setAttribute("userEmail", user.getEmail());

            return ResponseEntity.ok(
                java.util.Map.of(
                    "message", "Login successful!",
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole()
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // GET CURRENT LOGGED-IN USER
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            return ResponseEntity.status(401)
                .body("Not logged in");
        }

        return ResponseEntity.ok(
            java.util.Map.of(
                "id", userId,
                "name", session.getAttribute("userName"),
                "email", session.getAttribute("userEmail"),
                "role", session.getAttribute("userRole")
            )
        );
    }

    // LOGOUT
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {

        SecurityContextHolder.clearContext();
        session.invalidate();

        return ResponseEntity.ok(
            "Logged out successfully!"
        );
    }
}
