package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.dto.PurchaseOrderDTO;
import com.library.model.dto.VendorDTO;
import com.library.service.AcquisitionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/acquisitions")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
public class AcquisitionController {

    private final AcquisitionService acquisitionService;

    // --- Vendors ---

    @GetMapping("/vendors")
    public ResponseEntity<ApiResponse<List<VendorDTO>>> getAllVendors() {
        return ResponseEntity.ok(ApiResponse.success("Vendors retrieved", acquisitionService.getAllVendors()));
    }

    @PostMapping("/vendors")
    public ResponseEntity<ApiResponse<VendorDTO>> createVendor(@RequestBody VendorDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Vendor created successfully", acquisitionService.createVendor(dto)));
    }

    @PutMapping("/vendors/{id}")
    public ResponseEntity<ApiResponse<VendorDTO>> updateVendor(@PathVariable String id, @RequestBody VendorDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Vendor updated successfully", acquisitionService.updateVendor(id, dto)));
    }

    @DeleteMapping("/vendors/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@PathVariable String id) {
        acquisitionService.deleteVendor(id);
        return ResponseEntity.ok(ApiResponse.success("Vendor deleted successfully", null));
    }

    // --- Purchase Orders ---

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<PurchaseOrderDTO>>> getAllOrders() {
        return ResponseEntity.ok(ApiResponse.success("Purchase orders retrieved", acquisitionService.getAllOrders()));
    }

    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<PurchaseOrderDTO>> createOrder(@RequestBody PurchaseOrderDTO dto) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Purchase order created", acquisitionService.createOrder(dto)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<PurchaseOrderDTO>> updateOrder(@PathVariable String id, @RequestBody PurchaseOrderDTO dto) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Purchase order updated", acquisitionService.updateOrder(id, dto)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // --- Budgets ---

    @GetMapping("/budget/department")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>> getBudgetByDepartment() {
        return ResponseEntity.ok(ApiResponse.success("Budget by department retrieved", acquisitionService.getBudgetSpentByDepartment()));
    }

    @GetMapping("/budget/category")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>> getBudgetByCategory() {
        return ResponseEntity.ok(ApiResponse.success("Budget by category retrieved", acquisitionService.getBudgetSpentByCategory()));
    }
}
