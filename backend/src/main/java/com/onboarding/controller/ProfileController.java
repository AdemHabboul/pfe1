package com.onboarding.controller;

import com.onboarding.dto.ChangePasswordDTO;
import com.onboarding.dto.UpdateProfileDTO;
import com.onboarding.dto.UserProfileDTO;
import com.onboarding.entity.User;
import com.onboarding.service.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:3000")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserProfile(@NonNull @PathVariable Long userId) {
        try {
            UserProfileDTO user = profileService.getUserProfile(userId);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @PutMapping("/{userId}")
    public ResponseEntity<?> updateProfile(@NonNull @PathVariable Long userId, @RequestBody UpdateProfileDTO profileDTO) {
        try {
            User updatedUser = profileService.updateProfile(userId, profileDTO);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/{userId}/change-password")
    public ResponseEntity<?> changePassword(@NonNull @PathVariable Long userId, @RequestBody ChangePasswordDTO passwordDTO) {
        try {
            boolean success = profileService.changePassword(userId, passwordDTO);
            if (success) {
                return ResponseEntity.ok("Password changed successfully");
            } else {
                return ResponseEntity.badRequest().body("Current password is incorrect");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/{userId}/upload-photo")
    public ResponseEntity<?> uploadProfilePhoto(@NonNull @PathVariable Long userId, @RequestParam("file") MultipartFile file) {
        try {
            if (file == null) {
                return ResponseEntity.badRequest().body("No file received");
            }
            
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Please select a file to upload");
            }

            String photoUrl = profileService.uploadProfilePhoto(userId, file);
            return ResponseEntity.ok(photoUrl);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error uploading photo: " + e.getMessage());
        }
    }
}
