package com.library.model.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Document(collection = "book_holds")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookHold {

    @Id
    private String id;

    @DocumentReference(lazy = true)
    private Book book;

    @DocumentReference(lazy = true)
    private Member member;

    @Builder.Default
    private LocalDateTime requestDate = LocalDateTime.now();

    @Builder.Default
    private Status status = Status.PENDING;

    public enum Status {
        PENDING, FULFILLED, CANCELLED
    }
}
