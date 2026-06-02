package com.library.service;

import com.library.model.dto.DashboardStatsDTO;
import com.library.model.entity.Book;
import com.library.model.entity.BookIssue;
import com.library.model.entity.Fine;
import com.library.model.entity.Member;
import com.library.repository.BookIssueRepository;
import com.library.repository.BookRepository;
import com.library.repository.FineRepository;
import com.library.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final BookIssueRepository bookIssueRepository;
    private final FineRepository fineRepository;

    public DashboardStatsDTO getDashboardStats() {
        // Sum total copies of all books
        long totalBooks = bookRepository.findAll().stream()
                .mapToLong(b -> b.getTotalCopies() != null ? b.getTotalCopies() : 0)
                .sum();

        // Count members with ACTIVE status
        long activeMembers = memberRepository.findAll().stream()
                .filter(m -> m.getStatus() == Member.Status.ACTIVE)
                .count();

        // Count global active issues (ISSUED and OVERDUE)
        long pendingIssues = bookIssueRepository.countByStatus(BookIssue.Status.ISSUED)
                + bookIssueRepository.countByStatus(BookIssue.Status.OVERDUE);

        // Sum pending fine amounts
        BigDecimal totalFines = fineRepository.findByPaymentStatus(Fine.PaymentStatus.PENDING).stream()
                .map(Fine::getFineAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardStatsDTO.builder()
                .totalBooks(totalBooks)
                .activeMembers(activeMembers)
                .pendingIssues(pendingIssues)
                .totalFines(totalFines)
                .build();
    }
}
