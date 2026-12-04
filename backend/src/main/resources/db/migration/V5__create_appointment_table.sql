CREATE TABLE appointment (
    id BIGSERIAL PRIMARY KEY,
    prestation_id BIGINT NOT NULL REFERENCES prestation (id),
    gallery_item_id BIGINT REFERENCES gallery_item (id),
    nail_shape VARCHAR(20)
        CHECK (nail_shape IN ('CARRE', 'STILETTO', 'RONDE', 'BALLERINE', 'AMANDE')),
    inspiration_url VARCHAR(500),
    client_name VARCHAR(100) NOT NULL,
    client_email VARCHAR(150) NOT NULL,
    client_phone VARCHAR(30) NOT NULL,
    notes VARCHAR(500),
    start_at TIMESTAMP WITH TIME ZONE NOT NULL,
    end_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CHECK (end_at > start_at),
    CONSTRAINT appointment_no_overlap
        EXCLUDE USING gist (tstzrange(start_at, end_at) WITH &&)
        WHERE (status IN ('PENDING', 'CONFIRMED'))
);