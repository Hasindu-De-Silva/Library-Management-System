package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.dto.BookHoldDTO;
import com.library.service.BookHoldService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/holds")
@RequiredArgsConstructor
public class BookHoldController {

    private final BookHoldService bookHoldService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<BookHoldDTO>> placeHold(
            @RequestParam String bookId,
            @RequestParam String memberId) {
        try {
            BookHoldDTO hold = bookHoldService.placeHold(bookId, memberId);
            return ResponseEntity.ok(ApiResponse.success("Hold placed successfully", hold));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{holdId}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfHold(#holdId)")
    public ResponseEntity<ApiResponse<BookHoldDTO>> cancelHold(@PathVariable String holdId) {
        try {
            BookHoldDTO hold = bookHoldService.cancelHold(holdId);
            return ResponseEntity.ok(ApiResponse.success("Hold cancelled successfully", hold));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<List<BookHoldDTO>>> getAllHolds() {
        return ResponseEntity.ok(ApiResponse.success("All holds retrieved", bookHoldService.getAllHolds()));
    }

    @GetMapping("/book/{bookId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<List<BookHoldDTO>>> getHoldsByBook(@PathVariable String bookId) {
        return ResponseEntity.ok(ApiResponse.success("Book holds retrieved", bookHoldService.getHoldsByBook(bookId)));
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<List<BookHoldDTO>>> getMemberHolds(@PathVariable String memberId) {
        return ResponseEntity.ok(ApiResponse.success("Member holds retrieved", bookHoldService.getMemberHolds(memberId)));
    }
}
