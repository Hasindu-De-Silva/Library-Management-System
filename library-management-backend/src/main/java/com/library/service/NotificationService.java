package com.library.service;

import com.library.model.entity.Member;
import com.library.model.entity.Notification;
import com.library.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void createNotification(Member member, Notification.NotificationType type, String message) {
        Notification notification = Notification.builder()
                .member(member)
                .type(type)
                .message(message)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }

    public Page<Notification> getMemberNotifications(String memberId, Pageable pageable) {
        return notificationRepository.findByMember_IdOrderByCreatedAtDesc(memberId, pageable);
    }

    public long getUnreadCount(String memberId) {
        return notificationRepository.countByMember_IdAndIsReadFalse(memberId);
    }

    public void markAsRead(String notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }

    public void markAllAsRead(String memberId) {
        notificationRepository.findByMember_IdAndIsReadFalse(memberId).forEach(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }
}
