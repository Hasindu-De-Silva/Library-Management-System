package com.library.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FineDTO {
    private String id;
    private String issueId;
    private String bookTitle;
    private String memberId;
    private String memberName;
    private BigDecimal fineAmount;
    private String reason;
    private String paymentStatus;
    private LocalDate paymentDate;
}
