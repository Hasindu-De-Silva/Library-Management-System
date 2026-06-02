package com.library.service;

import com.library.model.entity.BookIssue;
import com.library.repository.BookIssueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScheduledTasks {

    private final BookIssueRepository bookIssueRepository;
    private final NotificationService notificationService;

    // Run every day at midnight
    @Scheduled(cron = "0 0 0 * * ?")
    public void processOverdueBooks() {
        LocalDate today = LocalDate.now();
        List<BookIssue> overdueIssues = bookIssueRepository.findByStatusAndDueDateBefore(BookIssue.Status.ISSUED, today);

        for (BookIssue issue : overdueIssues) {
            issue.setStatus(BookIssue.Status.OVERDUE);
            bookIssueRepository.save(issue);
            
            notificationService.createNotification(
                    issue.getMember(),
                    com.library.model.entity.Notification.NotificationType.OVERDUE,
                    "Your issued book '" + issue.getBook().getTitle() + "' is overdue. Please return it immediately to avoid further fines."
            );
        }
    }
}
