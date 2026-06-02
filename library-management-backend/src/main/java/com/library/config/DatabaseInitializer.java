package com.library.config;

import com.library.model.entity.Book;
import com.library.model.entity.Member;
import com.library.model.entity.User;
import com.library.repository.BookRepository;
import com.library.repository.MemberRepository;
import com.library.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final BookRepository bookRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("Checking database initialization...");

        // 1. Initialize Users and Member Profiles
        if (userRepository.count() == 0) {
            log.info("Seeding default users...");

            // Create Admin
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@library.com")
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);

            // Create Librarian
            User librarian = User.builder()
                    .username("librarian")
                    .password(passwordEncoder.encode("lib123"))
                    .email("librarian@library.com")
                    .role(User.Role.LIBRARIAN)
                    .build();
            librarian = userRepository.save(librarian);

            Member librarianProfile = Member.builder()
                    .user(librarian)
                    .fullName("Default Librarian")
                    .email(librarian.getEmail())
                    .phone("1234567890")
                    .address("Library Head Office")
                    .status(Member.Status.ACTIVE)
                    .membershipDate(LocalDate.now())
                    .build();
            memberRepository.save(librarianProfile);

            // Create Member
            User memberUser = User.builder()
                    .username("member")
                    .password(passwordEncoder.encode("member123"))
                    .email("member@library.com")
                    .role(User.Role.MEMBER)
                    .build();
            memberUser = userRepository.save(memberUser);

            Member memberProfile = Member.builder()
                    .user(memberUser)
                    .fullName("John Doe")
                    .email(memberUser.getEmail())
                    .phone("0987654321")
                    .address("123 Main Street, Cityville")
                    .status(Member.Status.ACTIVE)
                    .membershipDate(LocalDate.now())
                    .build();
            memberRepository.save(memberProfile);

            log.info("Default users seeded successfully.");
        }

        // 2. Initialize Books
        if (bookRepository.count() == 0) {
            log.info("Seeding sample books...");

            Book book1 = Book.builder()
                    .title("The Great Gatsby")
                    .author("F. Scott Fitzgerald")
                    .isbn("9780743273565")
                    .publisher("Scribner")
                    .publicationYear(1925)
                    .category("Fiction")
                    .totalCopies(5)
                    .availableCopies(5)
                    .price(new BigDecimal("15.99"))
                    .build();

            Book book2 = Book.builder()
                    .title("To Kill a Mockingbird")
                    .author("Harper Lee")
                    .isbn("9780061120084")
                    .publisher("Harper Perennial Modern Classics")
                    .publicationYear(1960)
                    .category("Fiction")
                    .totalCopies(3)
                    .availableCopies(3)
                    .price(new BigDecimal("12.99"))
                    .build();

            Book book3 = Book.builder()
                    .title("A Brief History of Time")
                    .author("Stephen Hawking")
                    .isbn("9780553380163")
                    .publisher("Bantam Books")
                    .publicationYear(1998)
                    .category("Science")
                    .totalCopies(2)
                    .availableCopies(2)
                    .price(new BigDecimal("22.50"))
                    .build();

            bookRepository.saveAll(Arrays.asList(book1, book2, book3));
            log.info("Sample books seeded successfully.");
        }
    }
}
