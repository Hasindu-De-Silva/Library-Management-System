package com.library.service;

import com.library.model.dto.FineDTO;
import com.library.model.entity.Fine;
import com.library.repository.FineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class FineService {

    private final FineRepository fineRepository;

    public Page<FineDTO> getAllFines(Pageable pageable) {
        return fineRepository.findAll(pageable).map(this::mapToDTO);
    }

    public Page<FineDTO> getMemberFines(String memberId, Pageable pageable) {
        return fineRepository.findByMemberId(memberId, pageable).map(this::mapToDTO);
    }

    public FineDTO payFine(String fineId) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new RuntimeException("Fine not found"));

        if (fine.getPaymentStatus() != Fine.PaymentStatus.PENDING) {
            throw new RuntimeException("Fine is already " + fine.getPaymentStatus().name());
        }

        fine.setPaymentStatus(Fine.PaymentStatus.PAID);
        fine.setPaymentDate(LocalDate.now());

        return mapToDTO(fineRepository.save(fine));
    }

    public FineDTO waiveFine(String fineId) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new RuntimeException("Fine not found"));

        if (fine.getPaymentStatus() != Fine.PaymentStatus.PENDING) {
            throw new RuntimeException("Fine is already " + fine.getPaymentStatus().name());
        }

        fine.setPaymentStatus(Fine.PaymentStatus.WAIVED);
        fine.setPaymentDate(LocalDate.now());

        return mapToDTO(fineRepository.save(fine));
    }

    private FineDTO mapToDTO(Fine fine) {
        return FineDTO.builder()
                .id(fine.getId())
                .issueId(fine.getIssue().getId())
                .bookTitle(fine.getIssue().getBook().getTitle())
                .memberId(fine.getMember().getId())
                .memberName(fine.getMember().getFullName())
                .fineAmount(fine.getFineAmount())
                .reason(fine.getReason())
                .paymentStatus(fine.getPaymentStatus().name())
                .paymentDate(fine.getPaymentDate())
                .build();
    }
}
