package com.library.service;

import com.library.config.CustomUserDetails;
import com.library.model.dto.AuthResponse;
import com.library.model.dto.LoginRequest;
import com.library.model.dto.RegisterRequest;
import com.library.model.entity.Member;
import com.library.model.entity.User;
import com.library.repository.MemberRepository;
import com.library.repository.UserRepository;
import com.library.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        // Validate Username (alphanumeric, underscores, hyphens, 4-20 chars)
        if (request.getUsername() == null || !request.getUsername().matches("^[a-zA-Z0-9_-]{4,20}$")) {
            throw new RuntimeException("Username must be between 4 and 20 characters and can only contain alphanumeric characters, underscores, or hyphens.");
        }

        // Validate Email format
        if (request.getEmail() == null || !request.getEmail().matches("^[a-zA-Z0-9_+&*-]+(?:\\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,7}$")) {
            throw new RuntimeException("Please provide a valid email address.");
        }

        // Validate Password complexity (minimum 8 chars, uppercase, lowercase, digit, and special char)
        String password = request.getPassword();
        if (password == null || password.length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters long.");
        }
        if (!password.matches(".*[A-Z].*")) {
            throw new RuntimeException("Password must contain at least one uppercase letter.");
        }
        if (!password.matches(".*[a-z].*")) {
            throw new RuntimeException("Password must contain at least one lowercase letter.");
        }
        if (!password.matches(".*[0-9].*")) {
            throw new RuntimeException("Password must contain at least one digit.");
        }
        if (!password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\",./<>?].*")) {
            throw new RuntimeException("Password must contain at least one special character.");
        }

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .role(request.getRole() != null ? request.getRole() : User.Role.MEMBER)
                .build();
        
        user = userRepository.save(user);

        // If the user is a MEMBER, LIBRARIAN or ADMIN, create a member profile
        if (user.getRole() == User.Role.MEMBER || user.getRole() == User.Role.LIBRARIAN || user.getRole() == User.Role.ADMIN) {
            Member.PatronType patronType = Member.PatronType.PUBLIC;
            if (request.getPatronType() != null) {
                try {
                    patronType = Member.PatronType.valueOf(request.getPatronType().toUpperCase());
                } catch (IllegalArgumentException e) {
                    // use default PUBLIC
                }
            }
            Member member = Member.builder()
                    .user(user)
                    .fullName(request.getFullName() != null && !request.getFullName().isEmpty() ? request.getFullName() : (user.getUsername().substring(0, 1).toUpperCase() + user.getUsername().substring(1) + " User"))
                    .email(user.getEmail())
                    .phone(request.getPhone() != null && !request.getPhone().isEmpty() ? request.getPhone() : "-")
                    .address(request.getAddress() != null && !request.getAddress().isEmpty() ? request.getAddress() : "-")
                    .status(Member.Status.ACTIVE)
                    .patronType(patronType)
                    .favorites(new java.util.ArrayList<>())
                    .membershipDate(java.time.LocalDate.now())
                    .build();
            memberRepository.save(member);
        }

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String jwtToken = jwtUtil.generateToken(userDetails);

        String memberId = getOrCreateMemberId(user);

        return AuthResponse.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .role(user.getRole().name())
                .userId(user.getId())
                .memberId(memberId)
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        CustomUserDetails userDetails = new CustomUserDetails(user);
        String jwtToken = jwtUtil.generateToken(userDetails);

        String memberId = getOrCreateMemberId(user);

        return AuthResponse.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .role(user.getRole().name())
                .userId(user.getId())
                .memberId(memberId)
                .build();
    }

    private String getOrCreateMemberId(User user) {
        if (user == null) return null;
        java.util.Optional<Member> optMember = memberRepository.findByUser(user);
        if (optMember.isPresent()) {
            return optMember.get().getId();
        }
        Member member = Member.builder()
                .user(user)
                .fullName(user.getUsername().substring(0, 1).toUpperCase() + user.getUsername().substring(1) + " User")
                .email(user.getEmail())
                .phone("-")
                .address("-")
                .status(Member.Status.ACTIVE)
                .patronType(Member.PatronType.PUBLIC)
                .favorites(new java.util.ArrayList<>())
                .membershipDate(java.time.LocalDate.now())
                .build();
        member = memberRepository.save(member);
        return member.getId();
    }
}
