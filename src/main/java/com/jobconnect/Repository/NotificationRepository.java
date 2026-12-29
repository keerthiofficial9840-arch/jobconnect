
package com.jobconnect.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobconnect.entity.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientEmailOrderByCreatedAtDesc(
            String recipientEmail);

    List<Notification> findByRecipientEmailAndIsReadFalse(
            String recipientEmail);
}
