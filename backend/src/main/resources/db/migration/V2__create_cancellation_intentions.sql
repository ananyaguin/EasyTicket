CREATE TABLE cancellation_intentions (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    contributor_id BIGINT NOT NULL,
    origin_station VARCHAR(80) NOT NULL,
    destination_station VARCHAR(80) NOT NULL,
    journey_date DATE NOT NULL,
    train_number VARCHAR(20) NOT NULL,
    train_name VARCHAR(80),
    travel_class VARCHAR(20) NOT NULL,
    ticket_status VARCHAR(40) NOT NULL,
    cancellation_reason VARCHAR(40) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_intentions_contributor FOREIGN KEY (contributor_id) REFERENCES users (id)
);

CREATE INDEX idx_intentions_contributor_created ON cancellation_intentions (contributor_id, created_at);
CREATE INDEX idx_intentions_status_date ON cancellation_intentions (status, journey_date);
