package com.zooi.zooi.backend.repository;

import com.zooi.zooi.backend.entity.Bug;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BugRepository extends JpaRepository<Bug, Long> {

    List<Bug> findByUserId(Long userId);

}