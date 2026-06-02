package com.library.repository;

import com.library.model.entity.BookIssue;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookIssueRepository extends MongoRepository<BookIssue, String> {
    List<BookIssue> findByMember_Id(String memberId);
    
    Page<BookIssue> findByMember_Id(String memberId, Pageable pageable);
    
    List<BookIssue> findByMember_IdAndStatus(String memberId, BookIssue.Status status);
    
    List<BookIssue> findByStatusAndDueDateBefore(BookIssue.Status status, LocalDate date);
    
    long countByMember_IdAndStatus(String memberId, BookIssue.Status status);

    boolean existsByIdAndMember_Id(String id, String memberId);

    long countByStatus(BookIssue.Status status);
}

