package com.onboarding.config;

import com.onboarding.service.AssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalTime;

@Component
public class ScheduledTasks {

    @Autowired
    private AssignmentService assignmentService;

    // Exécuter tous les jours à minuit pour mettre à jour automatiquement les statuts des assignations
    @Scheduled(cron = "0 0 0 * * ?")
    public void updateAssignmentStatusesDaily() {
        System.out.println("=== Mise à jour quotidienne automatique des statuts d'assignations - " + java.time.LocalDate.now() + " ===");
        assignmentService.checkAndUpdateOverdueAssignments();
        System.out.println("=== Mise à jour des statuts d'assignations terminée ===");
    }

    // Exécuter toutes les heures pour vérifier les parcours en retard (optionnel)
    @Scheduled(cron = "0 0 * * * ?")
    public void checkOverdueAssignmentsHourly() {
        // Optionnel : décommenter si vous voulez une vérification plus fréquente
        // assignmentService.checkAndUpdateOverdueAssignments();
    }
}
