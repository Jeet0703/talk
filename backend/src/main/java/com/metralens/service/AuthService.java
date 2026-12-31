package com.metralens.service;

import com.metralens.dto.AuthDtos.*;
import com.metralens.entity.Role;
import com.metralens.entity.User;
import com.metralens.exception.BadRequestException;
import com.metralens.repository.RoleRepository;
import com.metralens.repository.UserRepository;
import com.metralens.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserService userService;

    public AuthService(
            UserRepository userRepo,
            RoleRepository roleRepo,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            UserService userService
    ) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userService = userService;
    }

    @Transactional
    public UserSummary register(RegisterRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        if (userRepo.existsByEmail(email)) {
            throw new BadRequestException("An account with this email already exists.");
        }

        // Prevent privilege escalation during public self-registration: only CONSUMER or INSPECTOR allowed
        String requestedRole = req.getRole() != null ? req.getRole().trim().toUpperCase() : "CONSUMER";
        if (!requestedRole.equals("CONSUMER") && !requestedRole.equals("INSPECTOR")) {
            throw new BadRequestException("Self-registration is permitted only for CONSUMER or INSPECTOR roles.");
        }

        Role role = roleRepo.findByName(requestedRole)
                .orElseThrow(() -> new BadRequestException("Role not configured: " + requestedRole));

        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole(role);
        user.setDepartment(req.getDepartment());
        user.setBadgeNumber(req.getBadgeNumber());
        user.setPhone(req.getPhone());
        user.setActive(true);

        return userService.toSummary(userRepo.save(user));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, req.getPassword())
        );

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or password."));

        if (!user.isActive()) {
            throw new BadRequestException("User account is deactivated. Contact an administrator.");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole().getName(), user.getId());
        return new AuthResponse(token, "Bearer", userService.toSummary(user));
    }
}
