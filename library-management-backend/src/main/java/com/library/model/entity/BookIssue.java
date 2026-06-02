package com.library.model.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "book_issues")
@CompoundIndexes({
    @CompoundIndex(name = "idx_member_status", def = "{'member': 1, 'status': 1}")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookIssue {

    @Id
    private String id;

    @DocumentReference(lazy = true)
    private Book book;

    @DocumentReference(lazy = true)
    private Member member;

    @Builder.Default
    private LocalDate issueDate = LocalDate.now();

    @Indexed
    private LocalDate dueDate;

    private LocalDate returnDate;

    @Builder.Default
    private Status status = Status.ISSUED;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Status {
        ISSUED, RETURNED, OVERDUE
    }
}
