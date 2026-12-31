package com.metralens.controller;

import com.metralens.dto.InspectionDtos.CategoryRequest;
import com.metralens.entity.ProductCategory;
import com.metralens.exception.BadRequestException;
import com.metralens.repository.ProductCategoryRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final ProductCategoryRepository categoryRepo;

    public CategoryController(ProductCategoryRepository categoryRepo) {
        this.categoryRepo = categoryRepo;
    }

    @GetMapping
    public List<ProductCategory> listCategories() {
        return categoryRepo.findByActiveTrueOrderByNameAsc();
    }

    @PostMapping
    public ResponseEntity<ProductCategory> createCategory(@Valid @RequestBody CategoryRequest req) {
        String name = req.getName().trim();
        if (categoryRepo.findByNameIgnoreCase(name).isPresent()) {
            throw new BadRequestException("Category already exists: " + name);
        }
        ProductCategory saved = categoryRepo.save(new ProductCategory(name, req.getDescription()));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}
