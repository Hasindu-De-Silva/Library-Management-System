package com.library.service;

import com.library.model.dto.BookDTO;
import com.library.model.entity.Book;
import com.library.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final org.springframework.data.mongodb.core.MongoTemplate mongoTemplate;

    public Page<BookDTO> getAllBooks(Pageable pageable) {
        return bookRepository.findAll(pageable).map(this::mapToDTO);
    }

    public Page<BookDTO> searchBooks(String query, Pageable pageable) {
        return bookRepository.searchBooks(query, pageable).map(this::mapToDTO);
    }

    public Page<BookDTO> getFilteredBooks(String query, String category, String mediaType, String branchLocation, Pageable pageable) {
        org.springframework.data.mongodb.core.query.Query mongoQuery = new org.springframework.data.mongodb.core.query.Query();
        
        if (query != null && !query.trim().isEmpty()) {
            String regex = ".*" + java.util.regex.Pattern.quote(query.trim()) + ".*";
            mongoQuery.addCriteria(new org.springframework.data.mongodb.core.query.Criteria().orOperator(
                org.springframework.data.mongodb.core.query.Criteria.where("title").regex(regex, "i"),
                org.springframework.data.mongodb.core.query.Criteria.where("author").regex(regex, "i"),
                org.springframework.data.mongodb.core.query.Criteria.where("isbn").regex(regex, "i")
            ));
        }
        
        if (category != null && !category.trim().isEmpty()) {
            mongoQuery.addCriteria(org.springframework.data.mongodb.core.query.Criteria.where("category").is(category.trim()));
        }
        
        if (mediaType != null && !mediaType.trim().isEmpty()) {
            try {
                Book.MediaType mt = Book.MediaType.valueOf(mediaType.trim().toUpperCase());
                mongoQuery.addCriteria(org.springframework.data.mongodb.core.query.Criteria.where("mediaType").is(mt));
            } catch (IllegalArgumentException e) {
                // ignore invalid enum values
            }
        }
        
        if (branchLocation != null && !branchLocation.trim().isEmpty()) {
            mongoQuery.addCriteria(org.springframework.data.mongodb.core.query.Criteria.where("branchLocation").is(branchLocation.trim()));
        }
        
        long total = mongoTemplate.count(mongoQuery, Book.class);
        mongoQuery.with(pageable);
        java.util.List<Book> books = mongoTemplate.find(mongoQuery, Book.class);
        
        return new org.springframework.data.domain.PageImpl<>(books, pageable, total).map(this::mapToDTO);
    }

    public BookDTO getBookById(String id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        return mapToDTO(book);
    }

    public BookDTO addBook(BookDTO bookDTO) {
        if (bookDTO.getIsbn() != null && bookRepository.findByIsbn(bookDTO.getIsbn()).isPresent()) {
            throw new RuntimeException("Book with this ISBN already exists");
        }
        Book book = mapToEntity(bookDTO);
        book.setAvailableCopies(book.getTotalCopies()); // Initial state
        return mapToDTO(bookRepository.save(book));
    }

    public BookDTO updateBook(String id, BookDTO bookDTO) {
        Book existingBook = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        
        existingBook.setTitle(bookDTO.getTitle());
        existingBook.setAuthor(bookDTO.getAuthor());
        existingBook.setIsbn(bookDTO.getIsbn());
        existingBook.setPublisher(bookDTO.getPublisher());
        existingBook.setPublicationYear(bookDTO.getPublicationYear());
        existingBook.setCategory(bookDTO.getCategory());
        existingBook.setPrice(bookDTO.getPrice());
        if (bookDTO.getMediaType() != null) {
            existingBook.setMediaType(Book.MediaType.valueOf(bookDTO.getMediaType().toUpperCase()));
        }
        existingBook.setBranchLocation(bookDTO.getBranchLocation());
        existingBook.setIssn(bookDTO.getIssn());
        
        // Handling copies logic
        int diff = bookDTO.getTotalCopies() - existingBook.getTotalCopies();
        existingBook.setTotalCopies(bookDTO.getTotalCopies());
        existingBook.setAvailableCopies(existingBook.getAvailableCopies() + diff);
        
        return mapToDTO(bookRepository.save(existingBook));
    }

    public void deleteBook(String id) {
        bookRepository.deleteById(id);
    }

    private BookDTO mapToDTO(Book book) {
        return BookDTO.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .isbn(book.getIsbn())
                .publisher(book.getPublisher())
                .publicationYear(book.getPublicationYear())
                .category(book.getCategory())
                .totalCopies(book.getTotalCopies())
                .availableCopies(book.getAvailableCopies())
                .price(book.getPrice())
                .mediaType(book.getMediaType() != null ? book.getMediaType().name() : null)
                .branchLocation(book.getBranchLocation())
                .issn(book.getIssn())
                .build();
    }

    private Book mapToEntity(BookDTO dto) {
        return Book.builder()
                .title(dto.getTitle())
                .author(dto.getAuthor())
                .isbn(dto.getIsbn())
                .publisher(dto.getPublisher())
                .publicationYear(dto.getPublicationYear())
                .category(dto.getCategory())
                .totalCopies(dto.getTotalCopies())
                .price(dto.getPrice())
                .mediaType(dto.getMediaType() != null ? Book.MediaType.valueOf(dto.getMediaType().toUpperCase()) : Book.MediaType.BOOK)
                .branchLocation(dto.getBranchLocation())
                .issn(dto.getIssn())
                .build();
    }
}
