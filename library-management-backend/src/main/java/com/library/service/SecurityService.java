package com.library.service;

import com.library.config.CustomUserDetails;
import com.library.model.entity.Fine;
import com.library.model.entity.Member;
import com.library.model.entity.User;
import com.library.repository.FineRepository;
import com.library.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.library.repository.BookIssueRepository;

@Service("securityService")
@RequiredArgsConstructor
public class SecurityService {

    private final MemberRepository memberRepository;
    private final FineRepository fineRepository;
    private final com.library.repository.BookHoldRepository bookHoldRepository;
    private final BookIssueRepository bookIssueRepository;

    public boolean isSelfMember(String memberId) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            User user = ((CustomUserDetails) principal).getUser();
            Member member = memberRepository.findByUser_Id(user.getId()).orElse(null);
            return member != null && member.getId().equals(memberId);
        }
        return false;
    }

    public boolean isSelfFine(String fineId) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            User user = ((CustomUserDetails) principal).getUser();
            Member member = memberRepository.findByUser_Id(user.getId()).orElse(null);
            if (member != null) {
                Fine fine = fineRepository.findById(fineId).orElse(null);
                return fine != null && fine.getMember().getId().equals(member.getId());
            }
        }
        return false;
    }

    public boolean isSelfHold(String holdId) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            User user = ((CustomUserDetails) principal).getUser();
            Member member = memberRepository.findByUser_Id(user.getId()).orElse(null);
            if (member != null) {
                return bookHoldRepository.existsByIdAndMember_Id(holdId, member.getId());
            }
        }
        return false;
    }

    public boolean isSelfUser(String userId) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            User user = ((CustomUserDetails) principal).getUser();
            return user != null && user.getId().equals(userId);
        }
        return false;
    }

    public boolean isSelfIssue(String issueId) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            User user = ((CustomUserDetails) principal).getUser();
            Member member = memberRepository.findByUser_Id(user.getId()).orElse(null);
            if (member != null) {
                return bookIssueRepository.existsByIdAndMember_Id(issueId, member.getId());
            }
        }
        return false;
    }
}
