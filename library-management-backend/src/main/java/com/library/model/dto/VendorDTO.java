package com.library.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class VendorDTO {
    private String id;
    private String name;
    private String contactEmail;
    private String phone;
    private String address;
}
