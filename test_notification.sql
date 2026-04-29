-- Insert test notification
INSERT INTO notifications (message, type, is_read, user_id, date_creation) 
VALUES ('Welcome to the notifications system! This is a test notification.', 'SYSTEM_ALERT', FALSE, 1, NOW());

-- Insert another test notification
INSERT INTO notifications (message, type, is_read, user_id, date_creation) 
VALUES ('Your assignment has been completed successfully.', 'ASSIGNMENT_COMPLETE', FALSE, 1, NOW());

-- Insert a read notification
INSERT INTO notifications (message, type, is_read, user_id, date_creation) 
VALUES ('This is a read notification for testing.', 'ETAPE_COMPLETE', TRUE, 1, NOW());
