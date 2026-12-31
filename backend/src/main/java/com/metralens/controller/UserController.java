package com.metralens.controller;

import com.metralens.dto.AuthDtos.*;
import com.metralens.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserSummary> listUsers() {
        return userService.listUsers();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserSummary updateUserStatus(
            @PathVariable Long id,
            @RequestBody UpdateUserStatusRequest req
    ) {
        return userService.updateUserStatus(id, req);
    }

    @GetMapping("/profile")
    public UserSummary getProfile(@AuthenticationPrincipal UserDetails principal) {
        return userService.getProfile(principal.getUsername());
    }

    @PutMapping("/profile")
    public UserSummary updateProfile(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody UpdateProfileRequest req
    ) {
        return userService.updateProfile(principal.getUsername(), req);
    }
}
