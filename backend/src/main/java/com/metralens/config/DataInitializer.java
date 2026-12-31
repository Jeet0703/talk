package com.metralens.config;

import com.metralens.entity.ProductCategory;
import com.metralens.entity.Role;
import com.metralens.repository.ProductCategoryRepository;
import com.metralens.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedCoreMetadata(RoleRepository roleRepo, ProductCategoryRepository categoryRepo) {
        return args -> {
            seedRole(roleRepo, "ADMIN", "System administrator");
            seedRole(roleRepo, "INSPECTOR", "Legal Metrology inspector");
            seedRole(roleRepo, "CONSUMER", "Consumer user");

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
        };
    }

    private void seedRole(RoleRepository repo, String name, String desc) {
        if (repo.findByName(name).isEmpty()) {
            repo.save(new Role(name, desc));
        }
    }
}
