-- Create notifications table with proper schema
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_lecture TIMESTAMP NULL,
    user_id BIGINT NOT NULL,
    sender_id BIGINT NULL,
    entity_type VARCHAR(100) NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_read (read),
    INDEX idx_date_creation (date_creation),
    INDEX idx_type (type),
    INDEX idx_entity (entity_type, entity_id)
);
