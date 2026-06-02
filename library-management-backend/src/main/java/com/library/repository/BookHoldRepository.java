package com.library.repository;

import com.library.model.entity.BookHold;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookHoldRepository extends MongoRepository<BookHold, String> {
    List<BookHold> findByBook_Id(String bookId);
    List<BookHold> findByMember_Id(String memberId);
    List<BookHold> findByBook_IdAndStatus(String bookId, BookHold.Status status);
    List<BookHold> findByMember_IdAndStatus(String memberId, BookHold.Status status);
    
    boolean existsByIdAndMember_Id(String id, String memberId);
}

