package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.entity.Notification;
import com.library.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<Page<Notification>>> getMemberNotifications(
            @PathVariable String memberId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Notifications retrieved", notificationService.getMemberNotifications(memberId, pageable)));
    }

    @GetMapping("/member/{memberId}/unread-count")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(@PathVariable String memberId) {
        return ResponseEntity.ok(ApiResponse.success("Unread count retrieved", notificationService.getUnreadCount(memberId)));
    }

    @PostMapping("/{notificationId}/read")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN', 'MEMBER')")
    public ResponseEntity<ApiResponse<Void>> markAsRead(@PathVariable String notificationId) {
        notificationService.markAsRead(notificationId);
        return ResponseEntity.ok(ApiResponse.success("Notification marked as read", null));
    }

    @PostMapping("/member/{memberId}/read-all")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN') or @securityService.isSelfMember(#memberId)")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(@PathVariable String memberId) {
        notificationService.markAllAsRead(memberId);
        return ResponseEntity.ok(ApiResponse.success("All notifications marked as read", null));
    }
}
