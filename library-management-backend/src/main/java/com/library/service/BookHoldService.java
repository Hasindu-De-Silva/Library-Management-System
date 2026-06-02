package com.library.service;

import com.library.model.dto.BookHoldDTO;
import com.library.model.entity.Book;
import com.library.model.entity.BookHold;
import com.library.model.entity.Member;
import com.library.repository.BookHoldRepository;
import com.library.repository.BookRepository;
import com.library.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookHoldService {

    private final BookHoldRepository bookHoldRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;

    public BookHoldDTO placeHold(String bookId, String memberId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        Member.Status status = member.getStatus() != null ? member.getStatus() : Member.Status.ACTIVE;
        if (status != Member.Status.ACTIVE) {
            throw new RuntimeException("Member account is not active");
        }

        // Only allow holds if book is currently unavailable
        if (book.getAvailableCopies() > 0) {
            throw new RuntimeException("Book is currently available for checkout. No need to hold.");
        }

        // Check if member already has a pending hold on this book
        List<BookHold> existingHolds = bookHoldRepository.findByMember_IdAndStatus(memberId, BookHold.Status.PENDING);
        boolean hasPending = existingHolds.stream()
                .anyMatch(h -> h.getBook().getId().equals(bookId));
        if (hasPending) {
            throw new RuntimeException("You already have a pending hold for this book");
        }

        BookHold hold = BookHold.builder()
                .book(book)
                .member(member)
                .status(BookHold.Status.PENDING)
                .build();

        return mapToDTO(bookHoldRepository.save(hold));
    }

    public BookHoldDTO cancelHold(String holdId) {
        BookHold hold = bookHoldRepository.findById(holdId)
                .orElseThrow(() -> new RuntimeException("Hold record not found"));

        if (hold.getStatus() != BookHold.Status.PENDING) {
            throw new RuntimeException("Only pending holds can be cancelled");
        }

        hold.setStatus(BookHold.Status.CANCELLED);
        return mapToDTO(bookHoldRepository.save(hold));
    }

    public List<BookHoldDTO> getHoldsByBook(String bookId) {
        return bookHoldRepository.findByBook_Id(bookId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<BookHoldDTO> getMemberHolds(String memberId) {
        return bookHoldRepository.findByMember_Id(memberId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<BookHoldDTO> getAllHolds() {
        return bookHoldRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private BookHoldDTO mapToDTO(BookHold hold) {
        return BookHoldDTO.builder()
                .id(hold.getId())
                .bookId(hold.getBook().getId())
                .bookTitle(hold.getBook().getTitle())
                .memberId(hold.getMember().getId())
                .memberName(hold.getMember().getFullName())
                .requestDate(hold.getRequestDate())
                .status(hold.getStatus().name())
                .build();
    }
}
