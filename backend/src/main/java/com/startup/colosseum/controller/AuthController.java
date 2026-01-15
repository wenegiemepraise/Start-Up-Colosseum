package com.startup.colosseum.controller;

import com.startup.colosseum.dto.UserRegistrationRequest;
import com.startup.colosseum.entity.User;
import com.startup.colosseum.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @PostMapping("/signup")
    public ResponseEntity<?> register(@Valid @RequestBody UserRegistrationRequest request, HttpSession session) {
        return userService.register(request.getUsername(), request.getPassword())
                .map(user -> {
                    session.setAttribute("userId", user.getId());
                    session.setAttribute("username", user.getUsername());
                    return ResponseEntity.ok(Map.of("message", "User registered successfully!"));
                })
                .orElseGet(() -> ResponseEntity.badRequest().body(Map.of("message", "Username already taken")));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody UserRegistrationRequest request, HttpSession session) {
        return userService.authenticate(request.getUsername(), request.getPassword())
                .map(user -> {
                    session.setAttribute("userId", user.getId());
                    session.setAttribute("username", user.getUsername());
                    session.setAttribute("idea_name", user.getIdeaName());
                    session.setAttribute("idea", user.getIdea());
                    return ResponseEntity.ok(Map.of(
                            "message", "Welcome back, " + user.getUsername() + "!",
                            "userId", user.getId(),
                            "username", user.getUsername(),
                            "idea_name", user.getIdeaName(),
                            "idea", user.getIdea()
                    ));
                })
                .orElseGet(() -> ResponseEntity.status(401).body(Map.of("message", "Invalid username or password.")));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }
}
