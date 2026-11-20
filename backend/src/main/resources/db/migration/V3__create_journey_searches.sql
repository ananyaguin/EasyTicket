CREATE TABLE journey_searches (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    seeker_id BIGINT NOT NULL,
    origin_station VARCHAR(80) NOT NULL,
    destination_station VARCHAR(80) NOT NULL,
    journey_date DATE NOT NULL,
    travel_class VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_searches_seeker FOREIGN KEY (seeker_id) REFERENCES users (id)
);

CREATE INDEX idx_searches_seeker_created ON journey_searches (seeker_id, created_at);
CREATE INDEX idx_searches_status_date ON journey_searches (status, journey_date);
CREATE INDEX idx_searches_route ON journey_searches (origin_station, destination_station, journey_date);
