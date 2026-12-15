
package com.zooi.zooi.backend;

import com.zooi.zooi.backend.entity.Bug;
import com.zooi.zooi.backend.service.BugService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpSession;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bugs")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://radiant-beauty-production-7264a2d4.up.railway.app"
})
public class BugController {

    private final BugService bugService;

    public BugController(BugService bugService) {
        this.bugService = bugService;
    }

    private Long getUserId(HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Please log in first"
            );
        }

        return userId;
    }

    @PostMapping
    public Bug createBug(
            @RequestBody Bug bug,
            HttpSession session) {

        Long userId = getUserId(session);
        return bugService.createBug(bug, userId);
    }

    @GetMapping
    public List<Bug> getAllBugs(HttpSession session) {
        Long userId = getUserId(session);
        return bugService.getAllBugs(userId);
    }

    @GetMapping("/{id}")
    public Bug getBugById(
            @PathVariable Long id,
            HttpSession session) {

        Long userId = getUserId(session);
        Bug bug = bugService.getBugById(id, userId);

        if (bug == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Bug not found"
            );
        }

        return bug;
    }

    @DeleteMapping("/{id}")
    public String deleteBug(
            @PathVariable Long id,
            HttpSession session) {

        Long userId = getUserId(session);
        bugService.deleteBug(id, userId);

        return "Bug deleted successfully!";
    }

    @PatchMapping("/{id}/status")
    public Bug updateBugStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            HttpSession session) {

        Long userId = getUserId(session);
        Bug bug = bugService.getBugById(id, userId);

        if (bug == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Bug not found"
            );
        }

        bug.setStatus(body.get("status"));

        return bugService.createBug(bug, userId);
    }
}
