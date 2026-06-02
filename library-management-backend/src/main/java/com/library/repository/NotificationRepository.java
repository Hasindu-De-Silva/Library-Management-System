package com.library.repository;

import com.library.model.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByMember_IdOrderByCreatedAtDesc(String memberId);
    
    Page<Notification> findByMember_IdOrderByCreatedAtDesc(String memberId, Pageable pageable);
    
    List<Notification> findByMember_IdAndIsReadFalse(String memberId);
    
    long countByMember_IdAndIsReadFalse(String memberId);
}

