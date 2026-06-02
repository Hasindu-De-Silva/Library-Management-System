package com.library.service;

import com.library.model.dto.IssueDTO;
import com.library.model.entity.Book;
import com.library.model.entity.BookIssue;
import com.library.model.entity.BookHold;
import com.library.model.entity.Fine;
import com.library.model.entity.Member;
import com.library.repository.BookIssueRepository;
import com.library.repository.BookRepository;
import com.library.repository.FineRepository;
import com.library.repository.MemberRepository;
import com.library.repository.BookHoldRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class IssueService {

    private final BookIssueRepository bookIssueRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final FineRepository fineRepository;
    private final BookHoldRepository bookHoldRepository;
    private final NotificationService notificationService;

    private static final int ISSUE_DAYS = 14;
    private static final BigDecimal DAILY_FINE_RATE = new BigDecimal("5.00");

    public IssueDTO issueBook(String bookId, String memberId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        
        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book is currently not available");
        }

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        Member.Status status = member.getStatus() != null ? member.getStatus() : Member.Status.ACTIVE;
        if (status != Member.Status.ACTIVE) {
            throw new RuntimeException("Member account is not active");
        }

        // Limit checking (e.g. max 3 books per member)
        long currentIssues = bookIssueRepository.countByMember_IdAndStatus(memberId, BookIssue.Status.ISSUED);
        if (currentIssues >= 3) {
            throw new RuntimeException("Member has reached maximum limit of issued books");
        }

        BookIssue issue = BookIssue.builder()
                .book(book)
                .member(member)
                .issueDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(ISSUE_DAYS))
                .status(BookIssue.Status.ISSUED)
                .build();

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        return mapToDTO(bookIssueRepository.save(issue));
    }

    public IssueDTO returnBook(String issueId) {
        BookIssue issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue record not found"));

        if (issue.getStatus() == BookIssue.Status.RETURNED) {
            throw new RuntimeException("Book is already returned");
        }

        issue.setReturnDate(LocalDate.now());
        issue.setStatus(BookIssue.Status.RETURNED);

        // Fetch the real book entity to avoid proxy save issues
        Book book = bookRepository.findById(issue.getBook().getId())
                .orElseThrow(() -> new RuntimeException("Book not found"));
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        // Calculate Fine
        if (issue.getReturnDate().isAfter(issue.getDueDate())) {
            long daysOverdue = ChronoUnit.DAYS.between(issue.getDueDate(), issue.getReturnDate());
            BigDecimal fineAmount = DAILY_FINE_RATE.multiply(BigDecimal.valueOf(daysOverdue));

            Fine fine = Fine.builder()
                    .issue(issue)
                    .member(issue.getMember())
                    .fineAmount(fineAmount)
                    .reason("Overdue by " + daysOverdue + " days")
                    .paymentStatus(Fine.PaymentStatus.PENDING)
                    .build();
            fineRepository.save(fine);
        }

        // Fulfill Book holds/reservations if any member is in queue
        java.util.List<BookHold> pendingHolds = bookHoldRepository.findByBook_IdAndStatus(book.getId(), BookHold.Status.PENDING);
        if (!pendingHolds.isEmpty()) {
            pendingHolds.sort(java.util.Comparator.comparing(BookHold::getRequestDate));
            BookHold hold = pendingHolds.get(0);
            hold.setStatus(BookHold.Status.FULFILLED);
            bookHoldRepository.save(hold);

            // Re-allocate copy to the member holding the book
            book.setAvailableCopies(book.getAvailableCopies() - 1);
            bookRepository.save(book);

            BookIssue holdIssue = BookIssue.builder()
                    .book(book)
                    .member(hold.getMember())
                    .issueDate(LocalDate.now())
                    .dueDate(LocalDate.now().plusDays(ISSUE_DAYS))
                    .status(BookIssue.Status.ISSUED)
                    .build();
            bookIssueRepository.save(holdIssue);

            notificationService.createNotification(
                    hold.getMember(),
                    com.library.model.entity.Notification.NotificationType.REMINDER,
                    "The book '" + book.getTitle() + "' you reserved has been auto-allocated to you. Due date: " + holdIssue.getDueDate()
            );
        }

        return mapToDTO(bookIssueRepository.save(issue));
    }

    public Page<IssueDTO> getAllIssues(Pageable pageable) {
        return bookIssueRepository.findAll(pageable).map(this::mapToDTO);
    }

    public Page<IssueDTO> getMemberIssues(String memberId, Pageable pageable) {
        return bookIssueRepository.findByMember_Id(memberId, pageable).map(this::mapToDTO);
    }

    private IssueDTO mapToDTO(BookIssue issue) {
        return IssueDTO.builder()
                .id(issue.getId())
                .bookId(issue.getBook().getId())
                .bookTitle(issue.getBook().getTitle())
                .memberId(issue.getMember().getId())
                .memberName(issue.getMember().getFullName())
                .issueDate(issue.getIssueDate())
                .dueDate(issue.getDueDate())
                .returnDate(issue.getReturnDate())
                .status(issue.getStatus().name())
                .build();
    }
}
