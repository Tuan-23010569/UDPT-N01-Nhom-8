package com.example.product_service.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.product_service.model.Product;
import com.example.product_service.model.ProductVariant;
import com.example.product_service.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository repo;

    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    // ===== GET =====
    public List<Product> getAllProducts() {
        return repo.findAll();
    }

    // ===== CREATE =====
    public Product createProduct(Product product) {

        // GẮN PRODUCT CHO VARIANT (RẤT QUAN TRỌNG)
        if (product.getVariants() != null) {
            for (ProductVariant v : product.getVariants()) {
                v.setProduct(product);
            }
        }

        return repo.save(product);
    }

    // ===== UPDATE =====
    public Product updateProduct(Long id, Product p) {

        Product old = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // ===== BASIC =====
        old.setName(p.getName());
        old.setPrice(p.getPrice());
        old.setQuantity(p.getQuantity());

        // ===== TMĐT FIELDS =====
        old.setShortDescription(p.getShortDescription());
        old.setDescription(p.getDescription());
        old.setBrand(p.getBrand());
        old.setCategory(p.getCategory());
        old.setGender(p.getGender());
        old.setStatus(p.getStatus());

        // ===== VARIANTS (CỰC KỲ QUAN TRỌNG) =====
        old.getVariants().clear();

        if (p.getVariants() != null) {
            for (ProductVariant v : p.getVariants()) {
                v.setProduct(old);
                old.getVariants().add(v);
            }
        }

        return repo.save(old);
    }

    // ===== DELETE =====
    public void deleteProduct(Long id) {
        repo.deleteById(id);
    }
}
