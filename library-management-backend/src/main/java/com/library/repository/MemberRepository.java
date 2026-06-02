package com.library.repository;

import com.library.model.entity.Member;
import com.library.model.entity.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MemberRepository extends MongoRepository<Member, String> {
    Optional<Member> findByUser(User user);
    Optional<Member> findByUser_Id(String userId);
    
    Optional<Member> findByEmail(String email);
}
