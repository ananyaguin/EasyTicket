CREATE TABLE admin_audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT NOT NULL,
    action_type VARCHAR(40) NOT NULL,
    target_type VARCHAR(40) NOT NULL,
    target_id BIGINT NOT NULL,
    reason VARCHAR(500) NOT NULL,
    metadata VARCHAR(500),
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_audit_admin FOREIGN KEY (admin_id) REFERENCES users (id)
);

CREATE INDEX idx_audit_created ON admin_audit_logs (created_at);
CREATE INDEX idx_audit_target ON admin_audit_logs (target_type, target_id, id);
