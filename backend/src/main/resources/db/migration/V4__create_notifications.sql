CREATE TABLE notifications (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    notification_type VARCHAR(40) NOT NULL,
    title VARCHAR(120) NOT NULL,
    message VARCHAR(500) NOT NULL,
    related_intention_id BIGINT NOT NULL,
    related_search_id BIGINT NOT NULL,
    is_read BOOLEAN NOT NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_notifications_recipient FOREIGN KEY (recipient_id) REFERENCES users (id),
    CONSTRAINT fk_notifications_intention FOREIGN KEY (related_intention_id) REFERENCES cancellation_intentions (id),
    CONSTRAINT fk_notifications_search FOREIGN KEY (related_search_id) REFERENCES journey_searches (id),
    CONSTRAINT uq_notifications_recipient_pair UNIQUE (recipient_id, related_intention_id, related_search_id)
);

CREATE INDEX idx_notifications_recipient_created ON notifications (recipient_id, created_at);
CREATE INDEX idx_notifications_recipient_read ON notifications (recipient_id, is_read);
