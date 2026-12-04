CREATE TABLE gallery_item (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    media_url VARCHAR(500) NOT NULL,
    media_type VARCHAR(10) NOT NULL CHECK (media_type IN ('PHOTO', 'VIDEO')),
    category VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);