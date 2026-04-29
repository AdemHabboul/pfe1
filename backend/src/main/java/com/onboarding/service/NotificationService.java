package com.onboarding.service;

import com.onboarding.entity.Notification;
import com.onboarding.entity.NotificationType;
import com.onboarding.entity.User;
import com.onboarding.entity.Assignment;
import com.onboarding.entity.Etape;
import com.onboarding.repository.NotificationRepository;
import com.onboarding.repository.UserRepository;
import com.onboarding.repository.AssignmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AssignmentRepository assignmentRepository;
    
        
        
    /**
     * Send notification for assignment completion to manager
     */
    public void sendAssignmentCompletionNotification(Assignment assignment, User collaborateur) {
        try {
            System.out.println("DEBUG: Attempting to send assignment completion notification");
            System.out.println("DEBUG: Assignment ID: " + assignment.getId() + ", Title: " + assignment.getTitre());
            System.out.println("DEBUG: Collaborateur ID: " + collaborateur.getId() + ", Name: " + collaborateur.getPrenom() + " " + collaborateur.getNom());
            
            User manager = collaborateur.getManager();
            if (manager == null) {
                System.out.println("DEBUG: No manager found for collaborateur: " + collaborateur.getId());
                return;
            }
            
            System.out.println("DEBUG: Manager found: " + manager.getId() + ", Name: " + manager.getPrenom() + " " + manager.getNom());
            
            // Check if notification already exists
            System.out.println("DEBUG: Checking if notification already exists for ASSIGNMENT, ID: " + assignment.getId() + ", Manager ID: " + manager.getId());
            boolean notificationExists = notificationRepository.existsByEntityTypeAndEntityIdAndUserId(
                "ASSIGNMENT", assignment.getId(), manager.getId());
            System.out.println("DEBUG: Notification exists: " + notificationExists);
            
            if (!notificationExists) {
                System.out.println("DEBUG: Creating new notification");
                Notification notification = new Notification(
                    "Assignement complété: " + assignment.getTitre(),
                    NotificationType.ASSIGNMENT_COMPLETE,
                    manager.getId()
                );
                notification.setEntityType("ASSIGNMENT");
                notification.setEntityId(assignment.getId());
                notificationRepository.save(notification);
                
                System.out.println("Notification sent for assignment completion: " + assignment.getTitre() + 
                                 " to manager: " + manager.getId());
            } else {
                System.out.println("DEBUG: Notification already exists, skipping");
            }
        } catch (Exception e) {
            System.out.println("Error sending assignment completion notification: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for overdue assignments to collaborateur and manager
     */
    public void sendOverdueAssignmentNotification(Assignment assignment, User collaborateur) {
        try {
            User manager = collaborateur.getManager();
            if (manager == null) {
                System.out.println("No manager found for collaborateur: " + collaborateur.getId());
                return;
            }
            
            // Send notification to collaborateur
            Notification collaborateurNotification = new Notification(
                    "Assignement en retard: " + assignment.getTitre(),
                    NotificationType.ASSIGNMENT_OVERDUE,
                    collaborateur.getId()
            );
            collaborateurNotification.setEntityType("ASSIGNMENT");
            collaborateurNotification.setEntityId(assignment.getId());
            collaborateurNotification.setUserId(collaborateur.getId());
            notificationRepository.save(collaborateurNotification);
            
            // Send notification to manager
            Notification managerNotification = new Notification(
                    "Assignement en retard pour " + collaborateur.getPrenom() + " " + collaborateur.getNom() + ": " + assignment.getTitre(),
                    NotificationType.ASSIGNMENT_OVERDUE,
                    manager.getId()
            );
            managerNotification.setEntityType("ASSIGNMENT_MANAGER");
            managerNotification.setEntityId(assignment.getId());
            managerNotification.setUserId(manager.getId());
            notificationRepository.save(managerNotification);
            
            System.out.println("Overdue notification sent to collaborateur: " + collaborateur.getId() + 
                             " and manager: " + manager.getId());
        } catch (Exception e) {
            System.out.println("Error sending overdue notification: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for new user creation to admin
     */
    public void sendUserCreationNotification(User user) {
        try {
            // Find admin users
            List<User> admins = userRepository.findByRole(com.onboarding.entity.Role.ADMINISTRATEUR);
            
            for (User admin : admins) {
                Notification notification = new Notification(
                        "Nouvel utilisateur créé: " + user.getPrenom() + " " + user.getNom(),
                        NotificationType.USER_CREATED,
                        admin.getId()
                );
                notification.setEntityType("USER");
                notification.setEntityId(user.getId());
                notificationRepository.save(notification);
                
                System.out.println("User creation notification sent to admin: " + admin.getId());
            }
        } catch (Exception e) {
            System.out.println("Error sending user creation notification: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for new user creation to manager
     */
    public void sendUserCreationNotificationToManager(User user) {
        try {
            User manager = user.getManager();
            if (manager == null) {
                System.out.println("No manager found for user: " + user.getId());
                return;
            }
            
            // Check if notification already exists
            boolean notificationExists = notificationRepository.existsByEntityTypeAndEntityIdAndUserId(
                "USER_MANAGER", user.getId(), manager.getId());
            
            if (!notificationExists) {
                Notification notification = new Notification(
                    "Nouvel collaborateur ajouté: " + user.getPrenom() + " " + user.getNom() + " (" + user.getEmail() + ")",
                    NotificationType.USER_CREATED,
                    manager.getId()
                );
                notification.setEntityType("USER_MANAGER");
                notification.setEntityId(user.getId());
                notificationRepository.save(notification);
                
                System.out.println("User creation notification sent to manager: " + manager.getId() + " for user: " + user.getId());
            } else {
                System.out.println("User creation notification already exists for manager: " + manager.getId());
            }
        } catch (Exception e) {
            System.out.println("Error sending user creation notification to manager: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for user update to admin
     */
    public void sendUserUpdateNotification(User user) {
        try {
            List<User> admins = userRepository.findByRole(com.onboarding.entity.Role.ADMINISTRATEUR);
            
            for (User admin : admins) {
                Notification notification = new Notification(
                        "Utilisateur mis à jour: " + user.getPrenom() + " " + user.getNom(),
                        NotificationType.USER_UPDATED,
                        admin.getId()
                );
                notification.setEntityType("USER");
                notification.setEntityId(user.getId());
                notificationRepository.save(notification);
                
                System.out.println("User update notification sent to admin: " + admin.getId());
            }
        } catch (Exception e) {
            System.out.println("Error sending user update notification: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for user deletion to admin
     */
    public void sendUserDeletionNotification(User user) {
        try {
            List<User> admins = userRepository.findByRole(com.onboarding.entity.Role.ADMINISTRATEUR);
            
            for (User admin : admins) {
                Notification notification = new Notification(
                        "Utilisateur supprimé: " + user.getPrenom() + " " + user.getNom(),
                        NotificationType.USER_DELETED,
                        admin.getId()
                );
                notification.setEntityType("USER");
                notification.setEntityId(user.getId());
                notificationRepository.save(notification);
                
                System.out.println("User deletion notification sent to admin: " + admin.getId());
            }
        } catch (Exception e) {
            System.out.println("Error sending user deletion notification: " + e.getMessage());
        }
    }
    
    /**
     * Send system alert to all admin users
     */
    public void sendSystemAlert(String message) {
        try {
            List<User> admins = userRepository.findByRole(com.onboarding.entity.Role.ADMINISTRATEUR);
            
            for (User admin : admins) {
                Notification notification = new Notification(
                        message,
                        NotificationType.SYSTEM_ALERT,
                        admin.getId()
                );
                notificationRepository.save(notification);
                
                System.out.println("System alert sent to admin: " + admin.getId());
            }
        } catch (Exception e) {
            System.out.println("Error sending system alert: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for document upload
     */
    public void sendDocumentUploadNotification(Long userId, String documentName) {
        try {
            User user = userRepository.findById(userId).orElse(null);
            if (user != null) {
                return;
            }
            
            User manager = user.getManager();
            if (manager != null) {
                return;
            }
            
            Notification notification = new Notification(
                    "Document téléchargé: " + documentName,
                    NotificationType.DOCUMENT_UPLOADED,
                    manager.getId()
                );
            notification.setEntityType("DOCUMENT");
            notification.setEntityId(userId);
            notificationRepository.save(notification);
            
            System.out.println("Document upload notification sent to manager: " + manager.getId());
        } catch (Exception e) {
            System.out.println("Error sending document upload notification: " + e.getMessage());
        }
    }
    
    /**
     * Send notification for missing document
     */
    public void sendMissingDocumentNotification(Long userId, String documentName) {
        try {
            User user = userRepository.findById(userId).orElse(null);
            if (user == null) {
                return;
            }
            
            User manager = user.getManager();
            if (manager == null) {
                return;
            }
            
            Notification notification = new Notification(
                    "Document manquant: " + documentName,
                    NotificationType.DOCUMENT_MISSING,
                    manager.getId()
            );
            notification.setEntityType("DOCUMENT");
            notification.setEntityId(userId);
            notificationRepository.save(notification);
            
            System.out.println("Missing document notification sent to manager: " + manager.getId());
        } catch (Exception e) {
            System.out.println("Error sending missing document notification: " + e.getMessage());
        }
    }
    
    /**
     * Send notification when a checklist is blocked
     */
    public void sendChecklistBloqueeNotification(com.onboarding.entity.Checklist checklist, User collaborateur) {
        try {
            User manager = collaborateur.getManager();
            if (manager == null) {
                System.out.println("No manager found for checklist blocked notification");
                return;
            }
            
            // Check if notification already exists
            boolean notificationExists = notificationRepository.existsByEntityTypeAndEntityIdAndUserId(
                "CHECKLIST_BLOQUEE", checklist.getId(), manager.getId());
            
            if (!notificationExists) {
                Notification notification = new Notification(
                    "Checklist bloquée: " + checklist.getTitre() + " pour " + collaborateur.getPrenom() + " " + collaborateur.getNom(),
                    NotificationType.SYSTEM_ALERT, // Using SYSTEM_ALERT as we don't have a specific type
                    manager.getId()
                );
                notification.setEntityType("CHECKLIST_BLOQUEE");
                notification.setEntityId(checklist.getId());
                notificationRepository.save(notification);
                
                System.out.println("Checklist bloquée notification sent to manager: " + manager.getId() + " for checklist: " + checklist.getId());
            } else {
                System.out.println("Checklist bloquée notification already exists for manager: " + manager.getId());
            }
        } catch (Exception e) {
            System.out.println("Error sending checklist bloquée notification: " + e.getMessage());
        }
    }
    
    /**
     * Mark notification as read
     */
    public void markNotificationAsRead(Long notificationId) {
        try {
            Notification notification = notificationRepository.findById(notificationId).orElse(null);
            if (notification != null) {
                notification.setRead(true);
                notification.setDateLecture(LocalDateTime.now());
                notificationRepository.save(notification);
                
                System.out.println("Notification marked as read: " + notificationId);
            }
        } catch (Exception e) {
            System.out.println("Error marking notification as read: " + e.getMessage());
        }
    }
    
    /**
     * Delete notification
     */
    public void deleteNotification(Long notificationId) {
        try {
            notificationRepository.deleteById(notificationId);
            System.out.println("Notification deleted: " + notificationId);
        } catch (Exception e) {
            System.out.println("Error deleting notification: " + e.getMessage());
        }
    }
    
    /**
     * Get notifications for a specific user
     */
    public List<Notification> getNotificationsForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByDateCreationDesc(userId);
    }
    
    /**
     * Get unread notifications count for a user
     */
    public Long getUnreadNotificationsCount(Long userId) {
        try {
            List<Notification> unreadNotifications = notificationRepository.findUnreadNotificationsByUserId(userId);
            return (long) unreadNotifications.size();
        } catch (Exception e) {
            System.out.println("Error getting unread notifications count: " + e.getMessage());
            return 0L;
        }
    }
    
    /**
     * Mark all notifications as read for a user
     */
    public void markAllNotificationsAsRead(Long userId) {
        try {
            List<Notification> unreadNotifications = notificationRepository.findUnreadNotificationsByUserId(userId);
            
            for (Notification notification : unreadNotifications) {
                notification.setRead(true);
                notification.setDateLecture(LocalDateTime.now());
            }
            notificationRepository.saveAll(unreadNotifications);
            System.out.println("All notifications marked as read for user: " + userId);
        } catch (Exception e) {
            System.out.println("Error marking all notifications as read: " + e.getMessage());
        }
    }
    
    /**
     * Get notifications by type and user ID
     */
    public List<Notification> getNotificationsByTypeAndUserId(NotificationType type, Long userId) {
        try {
            return notificationRepository.findByEntityTypeAndUserIdOrderByDateCreationDesc(type.name(), userId);
        } catch (Exception e) {
            System.out.println("Error getting notifications by type and user: " + e.getMessage());
            return List.of();
        }
    }
}
