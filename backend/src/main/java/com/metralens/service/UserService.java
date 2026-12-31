package com.metralens.service;

import com.metralens.dto.AuthDtos.*;
import com.metralens.entity.Role;
import com.metralens.entity.User;
import com.metralens.exception.BadRequestException;
import com.metralens.exception.ResourceNotFoundException;
import com.metralens.repository.RoleRepository;
import com.metralens.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;

    public UserService(UserRepository userRepo, RoleRepository roleRepo) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
    }

    @Transactional(readOnly = true)
    public List<UserSummary> listUsers() {
        return userRepo.findAll().stream().map(this::toSummary).toList();
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    @Transactional(readOnly = true)
    public UserSummary getProfile(String email) {
        return toSummary(getByEmail(email));
    }

    @Transactional
    public UserSummary updateProfile(String email, UpdateProfileRequest req) {
        User user = getByEmail(email);
        user.setFullName(req.getFullName().trim());
        user.setDepartment(req.getDepartment());
        user.setBadgeNumber(req.getBadgeNumber());
        user.setPhone(req.getPhone());
        return toSummary(userRepo.save(user));
    }

    @Transactional
    public UserSummary updateUserStatus(Long id, UpdateUserStatusRequest req) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        if (req.getActive() != null) {
            user.setActive(req.getActive());
        }
        if (req.getRole() != null && !req.getRole().isBlank()) {
            String roleName = req.getRole().trim().toUpperCase();
            Role role = roleRepo.findByName(roleName)
                    .orElseThrow(() -> new BadRequestException("Unknown role: " + roleName));
            user.setRole(role);
        }
        return toSummary(userRepo.save(user));
    }

    public UserSummary toSummary(User u) {
        return new UserSummary(
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getRole().getName(),
                u.getDepartment(),
                u.getBadgeNumber(),
                u.getPhone(),
                u.isActive(),
                u.getCreatedAt()
        );
    }
}
