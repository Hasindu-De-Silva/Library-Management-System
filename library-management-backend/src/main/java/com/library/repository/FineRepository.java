package com.library.repository;

import com.library.model.entity.Fine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FineRepository extends MongoRepository<Fine, String> {
    @Query("{ 'member': ?0 }")
    List<Fine> findByMemberId(String memberId);
    
    @Query("{ 'member': ?0 }")
    Page<Fine> findByMemberId(String memberId, Pageable pageable);
    
    @Query("{ 'member': ?0, 'paymentStatus': ?1 }")
    List<Fine> findByMemberIdAndPaymentStatus(String memberId, Fine.PaymentStatus status);

    List<Fine> findByPaymentStatus(Fine.PaymentStatus paymentStatus);
}
