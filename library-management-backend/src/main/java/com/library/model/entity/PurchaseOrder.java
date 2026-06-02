package com.library.model.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "purchase_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseOrder {

    @Id
    private String id;

    @DocumentReference(lazy = true)
    private Vendor vendor;

    private String title;
    private Integer quantity;
    private BigDecimal pricePerUnit;

    @Builder.Default
    private LocalDateTime orderDate = LocalDateTime.now();

    @Builder.Default
    private Status status = Status.ORDERED;

    private String department;
    private String category;

    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    private String invoiceNumber;

    public enum Status {
        ORDERED, RECEIVED, CANCELLED
    }

    public enum PaymentStatus {
        UNPAID, PAID
    }
}
