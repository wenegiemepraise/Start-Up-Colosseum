package com.startup.colosseum.repository;

import com.startup.colosseum.entity.Debate;
import com.startup.colosseum.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DebateRepository extends JpaRepository<Debate, Long> {
    List<Debate> findTop10ByUserOrderByCreatedAtDesc(User user);
}
