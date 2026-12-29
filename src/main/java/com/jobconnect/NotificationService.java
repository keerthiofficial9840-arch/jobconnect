package com.jobconnect;
import java.util.List;

import org.springframework.stereotype.Service;

import com.jobconnect.Repository.NotificationRepository;
import com.jobconnect.entity.Notification;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(
            NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public Notification createNotification(
            String recipientEmail, String message) {

        Notification notification = new Notification();

        notification.setRecipientEmail(recipientEmail);
        notification.setMessage(message);
        notification.setRead(false);

        return notificationRepository.save(notification);
    }

    public List<Notification> getNotifications(String email) {
        return notificationRepository
                .findByRecipientEmailOrderByCreatedAtDesc(email);
    }

    public long getUnreadCount(String email) {
        return notificationRepository
                .findByRecipientEmailAndIsReadFalse(email)
                .size();
    }

    public void markAsRead(Long id, String email) {
        Notification notification = notificationRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Notification not found"));

        if (!notification.getRecipientEmail().equals(email)) {
            throw new RuntimeException("Access denied");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }
}
