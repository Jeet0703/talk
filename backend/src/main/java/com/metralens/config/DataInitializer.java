package com.metralens.config;

import com.metralens.entity.ProductCategory;
import com.metralens.entity.Role;
import com.metralens.entity.User;
import com.metralens.repository.ProductCategoryRepository;
import com.metralens.repository.RoleRepository;
import com.metralens.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class DataInitializer {

    @Value("${metralens.demo.admin-password:Admin@1234}")
    private String adminPassword;

    @Value("${metralens.demo.inspector-password:Inspector@1234}")
    private String inspectorPassword;

    @Value("${metralens.demo.consumer-password:Consumer@1234}")
    private String consumerPassword;

    @Bean
    CommandLineRunner seedCoreMetadata(
            RoleRepository roleRepo,
            ProductCategoryRepository categoryRepo,
            UserRepository userRepo,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            Role adminRole = seedRole(roleRepo, "ADMIN", "System administrator");
            Role inspectorRole = seedRole(roleRepo, "INSPECTOR", "Legal Metrology inspector");
            Role consumerRole = seedRole(roleRepo, "CONSUMER", "Consumer user");

            List<String> defaultCategories = List.of(
                    "Packaged Food",
                    "Beverages",
                    "Cosmetics & Personal Care",
                    "Household & Electronics",
                    "Imported Packaged Goods"
            );
            for (String cat : defaultCategories) {
                if (categoryRepo.findByNameIgnoreCase(cat).isEmpty()) {
                    categoryRepo.save(new ProductCategory(cat, cat + " packaged commodities"));
                }
            }

            seedUserIfMissing(userRepo, passwordEncoder, "System Administrator",
                    "admin@metralens.gov.in", adminPassword, adminRole, "Legal Metrology HQ", "LM-ADM-01");
            seedUserIfMissing(userRepo, passwordEncoder, "Senior LM Inspector",
                    "inspector@metralens.gov.in", inspectorPassword, inspectorRole, "State LM Dept", "LM-INS-101");
            seedUserIfMissing(userRepo, passwordEncoder, "Demo Consumer",
                    "consumer@metralens.in", consumerPassword, consumerRole, "Public Portal", null);
        };
    }

    private Role seedRole(RoleRepository repo, String name, String desc) {
        return repo.findByName(name).orElseGet(() -> repo.save(new Role(name, desc)));
    }

    private void seedUserIfMissing(
            UserRepository userRepo,
            PasswordEncoder encoder,
            String fullName,
            String email,
            String rawPassword,
            Role role,
            String department,
            String badgeNumber
    ) {
        if (userRepo.existsByEmail(email)) return;
        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(rawPassword));
        user.setRole(role);
        user.setDepartment(department);
        user.setBadgeNumber(badgeNumber);
        user.setActive(true);
        userRepo.save(user);
    }
}
