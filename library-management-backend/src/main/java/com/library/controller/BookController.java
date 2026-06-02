package com.library.controller;

import com.library.model.dto.ApiResponse;
import com.library.model.dto.BookDTO;
import com.library.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<BookDTO>>> getAllBooks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String mediaType,
            @RequestParam(required = false) String branchLocation) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("title").ascending());
        Page<BookDTO> books = bookService.getFilteredBooks(search, category, mediaType, branchLocation, pageable);
        
        return ResponseEntity.ok(ApiResponse.success("Books retrieved successfully", books));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookDTO>> getBookById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Book retrieved successfully", bookService.getBookById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<BookDTO>> addBook(@RequestBody BookDTO bookDTO) {
        return ResponseEntity.ok(ApiResponse.success("Book added successfully", bookService.addBook(bookDTO)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<BookDTO>> updateBook(@PathVariable String id, @RequestBody BookDTO bookDTO) {
        return ResponseEntity.ok(ApiResponse.success("Book updated successfully", bookService.updateBook(id, bookDTO)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<ApiResponse<Void>> deleteBook(@PathVariable String id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok(ApiResponse.success("Book deleted successfully", null));
    }
}
