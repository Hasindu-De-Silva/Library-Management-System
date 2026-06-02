package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.dto.IssueDTO;
import com.library.service.IssueService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<IssueDTO>> issueBook(@RequestParam String bookId, @RequestParam String memberId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Book issued successfully", issueService.issueBook(bookId, memberId)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/return/{issueId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfIssue(#issueId)")
    public ResponseEntity<ApiResponse<IssueDTO>> returnBook(@PathVariable String issueId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Book returned successfully", issueService.returnBook(issueId)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<Page<IssueDTO>>> getAllIssues(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("issueDate").descending());
        return ResponseEntity.ok(ApiResponse.success("Issues retrieved", issueService.getAllIssues(pageable)));
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<Page<IssueDTO>>> getMemberIssues(
            @PathVariable String memberId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("issueDate").descending());
        return ResponseEntity.ok(ApiResponse.success("Member issues retrieved", issueService.getMemberIssues(memberId, pageable)));
    }
}
