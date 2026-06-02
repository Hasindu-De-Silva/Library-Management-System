package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.dto.FineDTO;
import com.library.service.FineService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fines")
@RequiredArgsConstructor
public class FineController {

    private final FineService fineService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<Page<FineDTO>>> getAllFines(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Fines retrieved", fineService.getAllFines(pageable)));
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<Page<FineDTO>>> getMemberFines(
            @PathVariable String memberId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Member fines retrieved", fineService.getMemberFines(memberId, pageable)));
    }

    @PostMapping("/{fineId}/pay")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfFine(#fineId)")
    public ResponseEntity<ApiResponse<FineDTO>> payFine(@PathVariable String fineId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Fine paid successfully", fineService.payFine(fineId)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{fineId}/waive")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<FineDTO>> waiveFine(@PathVariable String fineId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Fine waived successfully", fineService.waiveFine(fineId)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
