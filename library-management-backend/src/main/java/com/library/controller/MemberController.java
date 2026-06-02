package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.dto.MemberDTO;
import com.library.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<Page<MemberDTO>>> getAllMembers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("fullName").ascending());
        return ResponseEntity.ok(ApiResponse.success("Members retrieved", memberService.getAllMembers(pageable)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#id)")
    public ResponseEntity<ApiResponse<MemberDTO>> getMemberById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Member retrieved", memberService.getMemberById(id)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#id)")
    public ResponseEntity<ApiResponse<MemberDTO>> updateMember(@PathVariable String id, @RequestBody MemberDTO memberDTO) {
        return ResponseEntity.ok(ApiResponse.success("Member updated", memberService.updateMember(id, memberDTO)));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfUser(#userId)")
    public ResponseEntity<ApiResponse<MemberDTO>> getMemberByUserId(@PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.success("Member profile retrieved", memberService.getMemberByUserId(userId)));
    }

    @PostMapping("/{id}/favorites/{bookId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#id)")
    public ResponseEntity<ApiResponse<MemberDTO>> addFavoriteBook(@PathVariable String id, @PathVariable String bookId) {
        return ResponseEntity.ok(ApiResponse.success("Book added to favorites", memberService.addFavoriteBook(id, bookId)));
    }

    @DeleteMapping("/{id}/favorites/{bookId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#id)")
    public ResponseEntity<ApiResponse<MemberDTO>> removeFavoriteBook(@PathVariable String id, @PathVariable String bookId) {
        return ResponseEntity.ok(ApiResponse.success("Book removed from favorites", memberService.removeFavoriteBook(id, bookId)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteMember(@PathVariable String id) {
        memberService.deleteMember(id);
        return ResponseEntity.ok(ApiResponse.success("Member deleted", null));
    }
}
