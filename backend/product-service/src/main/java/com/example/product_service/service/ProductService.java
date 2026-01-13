package com.example.product_service.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.product_service.model.Product;
import com.example.product_service.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    // Lấy tất cả sản phẩm
    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    // Thêm sản phẩm
    public Product createProduct(Product product) {
        return repository.save(product);
    }

    // Cập nhật sản phẩm
    public Product updateProduct(Long id, Product product) {
        Product oldProduct = repository.findById(id).orElseThrow();

        oldProduct.setName(product.getName());
        oldProduct.setPrice(product.getPrice());
        oldProduct.setQuantity(product.getQuantity());

        return repository.save(oldProduct);
    }

    // Xóa sản phẩm
    public void deleteProduct(Long id) {
        repository.deleteById(id);
    }
}
