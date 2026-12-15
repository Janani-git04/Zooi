package com.zooi.zooi.backend.service;

import com.zooi.zooi.backend.entity.Bug;
import com.zooi.zooi.backend.repository.BugRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BugService {

    private final BugRepository bugRepository;

    public BugService(BugRepository bugRepository) {
        this.bugRepository = bugRepository;
    }

    

    public Bug createBug(Bug bug, Long userId) {
        bug.setUser(
            new com.zooi.zooi.backend.auth.User()
        );
        bug.getUser().setId(userId);
        return bugRepository.save(bug);
    }

    

    public List<Bug> getAllBugs(Long userId) {
        return bugRepository.findByUserId(userId);
    }

    

    public Bug getBugById(Long id, Long userId) {
        return bugRepository.findById(id)
            .filter(bug -> bug.getUser() != null
                && bug.getUser().getId().equals(userId))
            .orElse(null);
    }

    

    public void deleteBug(Long id, Long userId) {
        Bug bug = getBugById(id, userId);

        if (bug == null) {
            throw new RuntimeException("Bug not found");
        }

        bugRepository.delete(bug);
    }
}