package com.library.model.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "books")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Book {

    @Id
    private String id;

    private String title;

    private String author;

    @Indexed(unique = true)
    private String isbn;

    private String publisher;

    private Integer publicationYear;

    private String category;

    @Builder.Default
    private Integer totalCopies = 1;

    @Builder.Default
    private Integer availableCopies = 1;

    private BigDecimal price;

    @Builder.Default
    private MediaType mediaType = MediaType.BOOK;

    private String branchLocation;

    private String issn;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum MediaType {
        BOOK, JOURNAL, MULTIMEDIA
    }
}

