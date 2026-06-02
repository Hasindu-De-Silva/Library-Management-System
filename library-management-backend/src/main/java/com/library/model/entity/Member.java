package com.library.model.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "members")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Member {

    @Id
    private String id;

    @DocumentReference(lazy = true)
    private User user;

    private String fullName;

    private String email;

    private String phone;

    private String address;

    @Builder.Default
    private LocalDate membershipDate = LocalDate.now();

    @Builder.Default
    private Status status = Status.ACTIVE;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private PatronType patronType = PatronType.PUBLIC;

    @Builder.Default
    private java.util.List<String> favorites = new java.util.ArrayList<>();

    private String profileImage;

    public enum Status {
        ACTIVE, INACTIVE, SUSPENDED
    }

    public enum PatronType {
        STUDENT, FACULTY, PUBLIC
    }
}
