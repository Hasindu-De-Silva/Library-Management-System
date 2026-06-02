package com.library.service;

import com.library.model.dto.PurchaseOrderDTO;
import com.library.model.dto.VendorDTO;
import com.library.model.entity.PurchaseOrder;
import com.library.model.entity.Vendor;
import com.library.repository.PurchaseOrderRepository;
import com.library.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AcquisitionService {

    private final VendorRepository vendorRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    // --- Vendor Management ---

    public List<VendorDTO> getAllVendors() {
        return vendorRepository.findAll().stream()
                .map(this::mapToVendorDTO)
                .collect(Collectors.toList());
    }

    public VendorDTO createVendor(VendorDTO dto) {
        Vendor vendor = Vendor.builder()
                .name(dto.getName())
                .contactEmail(dto.getContactEmail())
                .phone(dto.getPhone())
                .address(dto.getAddress())
                .build();
        return mapToVendorDTO(vendorRepository.save(vendor));
    }

    public VendorDTO updateVendor(String id, VendorDTO dto) {
        Vendor vendor = vendorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
        vendor.setName(dto.getName());
        vendor.setContactEmail(dto.getContactEmail());
        vendor.setPhone(dto.getPhone());
        vendor.setAddress(dto.getAddress());
        return mapToVendorDTO(vendorRepository.save(vendor));
    }

    public void deleteVendor(String id) {
        vendorRepository.deleteById(id);
    }

    // --- Purchase Orders ---

    public List<PurchaseOrderDTO> getAllOrders() {
        return purchaseOrderRepository.findAll().stream()
                .map(this::mapToOrderDTO)
                .collect(Collectors.toList());
    }

    public PurchaseOrderDTO createOrder(PurchaseOrderDTO dto) {
        Vendor vendor = vendorRepository.findById(dto.getVendorId())
                .orElseThrow(() -> new RuntimeException("Vendor not found"));

        PurchaseOrder order = PurchaseOrder.builder()
                .vendor(vendor)
                .title(dto.getTitle())
                .quantity(dto.getQuantity())
                .pricePerUnit(dto.getPricePerUnit())
                .department(dto.getDepartment() != null ? dto.getDepartment() : "General")
                .category(dto.getCategory() != null ? dto.getCategory() : "Books")
                .status(PurchaseOrder.Status.ORDERED)
                .paymentStatus(PurchaseOrder.PaymentStatus.UNPAID)
                .invoiceNumber(dto.getInvoiceNumber())
                .build();

        return mapToOrderDTO(purchaseOrderRepository.save(order));
    }

    public PurchaseOrderDTO updateOrder(String id, PurchaseOrderDTO dto) {
        PurchaseOrder order = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (dto.getStatus() != null) {
            order.setStatus(PurchaseOrder.Status.valueOf(dto.getStatus()));
        }
        if (dto.getPaymentStatus() != null) {
            order.setPaymentStatus(PurchaseOrder.PaymentStatus.valueOf(dto.getPaymentStatus()));
        }
        if (dto.getInvoiceNumber() != null) {
            order.setInvoiceNumber(dto.getInvoiceNumber());
        }

        return mapToOrderDTO(purchaseOrderRepository.save(order));
    }

    // --- Budget Tracking ---

    public Map<String, BigDecimal> getBudgetSpentByDepartment() {
        List<PurchaseOrder> orders = purchaseOrderRepository.findAll();
        Map<String, BigDecimal> budgetMap = new HashMap<>();

        for (PurchaseOrder order : orders) {
            if (order.getStatus() != PurchaseOrder.Status.CANCELLED) {
                BigDecimal cost = order.getPricePerUnit().multiply(BigDecimal.valueOf(order.getQuantity()));
                budgetMap.put(order.getDepartment(), budgetMap.getOrDefault(order.getDepartment(), BigDecimal.ZERO).add(cost));
            }
        }
        return budgetMap;
    }

    public Map<String, BigDecimal> getBudgetSpentByCategory() {
        List<PurchaseOrder> orders = purchaseOrderRepository.findAll();
        Map<String, BigDecimal> budgetMap = new HashMap<>();

        for (PurchaseOrder order : orders) {
            if (order.getStatus() != PurchaseOrder.Status.CANCELLED) {
                BigDecimal cost = order.getPricePerUnit().multiply(BigDecimal.valueOf(order.getQuantity()));
                budgetMap.put(order.getCategory(), budgetMap.getOrDefault(order.getCategory(), BigDecimal.ZERO).add(cost));
            }
        }
        return budgetMap;
    }

    // --- Mappings ---

    private VendorDTO mapToVendorDTO(Vendor vendor) {
        return VendorDTO.builder()
                .id(vendor.getId())
                .name(vendor.getName())
                .contactEmail(vendor.getContactEmail())
                .phone(vendor.getPhone())
                .address(vendor.getAddress())
                .build();
    }

    private PurchaseOrderDTO mapToOrderDTO(PurchaseOrder order) {
        BigDecimal total = order.getPricePerUnit().multiply(BigDecimal.valueOf(order.getQuantity()));
        return PurchaseOrderDTO.builder()
                .id(order.getId())
                .vendorId(order.getVendor() != null ? order.getVendor().getId() : null)
                .vendorName(order.getVendor() != null ? order.getVendor().getName() : null)
                .title(order.getTitle())
                .quantity(order.getQuantity())
                .pricePerUnit(order.getPricePerUnit())
                .totalAmount(total)
                .orderDate(order.getOrderDate())
                .status(order.getStatus().name())
                .department(order.getDepartment())
                .category(order.getCategory())
                .paymentStatus(order.getPaymentStatus().name())
                .invoiceNumber(order.getInvoiceNumber())
                .build();
    }
}
