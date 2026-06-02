package com.library.service;

import com.library.model.dto.MemberDTO;
import com.library.model.entity.Member;
import com.library.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;

    public Page<MemberDTO> getAllMembers(Pageable pageable) {
        return memberRepository.findAll(pageable).map(this::mapToDTO);
    }

    public MemberDTO getMemberById(String id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found"));
        return mapToDTO(member);
    }

    public MemberDTO updateMember(String id, MemberDTO memberDTO) {
        Member existingMember = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        existingMember.setFullName(memberDTO.getFullName());
        existingMember.setPhone(memberDTO.getPhone());
        existingMember.setAddress(memberDTO.getAddress());
        
        // Self-heal null database fields for older or seed records
        if (existingMember.getStatus() == null) {
            existingMember.setStatus(Member.Status.ACTIVE);
        }
        if (existingMember.getPatronType() == null) {
            existingMember.setPatronType(Member.PatronType.PUBLIC);
        }
        if (existingMember.getMembershipDate() == null) {
            existingMember.setMembershipDate(java.time.LocalDate.now());
        }
        
        boolean isAdminOrLibrarian = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getAuthorities()
                .stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_LIBRARIAN"));

        if (isAdminOrLibrarian) {
            if (memberDTO.getStatus() != null) {
                existingMember.setStatus(Member.Status.valueOf(memberDTO.getStatus()));
            }
            if (memberDTO.getPatronType() != null) {
                existingMember.setPatronType(Member.PatronType.valueOf(memberDTO.getPatronType().toUpperCase()));
            }
        }
        if (memberDTO.getProfileImage() != null) {
            existingMember.setProfileImage(memberDTO.getProfileImage());
        }

        return mapToDTO(memberRepository.save(existingMember));
    }

    public MemberDTO getMemberByUserId(String userId) {
        Member member = memberRepository.findByUser_Id(userId)
                .orElseThrow(() -> new RuntimeException("Member profile not found"));
        return mapToDTO(member);
    }

    public MemberDTO addFavoriteBook(String memberId, String bookId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        if (member.getFavorites() == null) {
            member.setFavorites(new java.util.ArrayList<>());
        }
        if (!member.getFavorites().contains(bookId)) {
            member.getFavorites().add(bookId);
        }
        return mapToDTO(memberRepository.save(member));
    }

    public MemberDTO removeFavoriteBook(String memberId, String bookId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        if (member.getFavorites() != null) {
            member.getFavorites().remove(bookId);
        }
        return mapToDTO(memberRepository.save(member));
    }

    public void deleteMember(String id) {
        memberRepository.deleteById(id);
    }

    private MemberDTO mapToDTO(Member member) {
        return MemberDTO.builder()
                .id(member.getId())
                .userId(member.getUser() != null ? member.getUser().getId() : null)
                .fullName(member.getFullName())
                .email(member.getEmail())
                .phone(member.getPhone())
                .address(member.getAddress())
                .membershipDate(member.getMembershipDate() != null ? member.getMembershipDate() : java.time.LocalDate.now())
                .status(member.getStatus() != null ? member.getStatus().name() : "ACTIVE")
                .patronType(member.getPatronType() != null ? member.getPatronType().name() : "PUBLIC")
                .favorites(member.getFavorites() != null ? member.getFavorites() : new java.util.ArrayList<>())
                .profileImage(member.getProfileImage())
                .build();
    }
}
