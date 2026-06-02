package com.library.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MemberDTO {
    private String id;
    private String userId;
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private LocalDate membershipDate;
    private String status;
    private String patronType;
    private java.util.List<String> favorites;
    private String profileImage;
}
