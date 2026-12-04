DELETE FROM gallery_item;

ALTER TABLE gallery_item
    ADD COLUMN shape VARCHAR(20) NOT NULL
    CHECK (shape IN ('CARRE', 'STILETTO', 'RONDE', 'BALLERINE', 'AMANDE'));

INSERT INTO gallery_item (title, media_url, media_type, category, shape) VALUES
    ('Amande 1', '/gallery/almond1.jpeg', 'PHOTO', 'Gel', 'AMANDE'),
    ('Amande 2', '/gallery/almond2.jpeg', 'PHOTO', 'Gel', 'AMANDE'),
    ('Amande 3', '/gallery/almond3.mp4', 'VIDEO', 'Gel', 'AMANDE'),
    ('Amande 4', '/gallery/almond4.mp4', 'VIDEO', 'Gel', 'AMANDE'),
    ('Ballerine 1', '/gallery/ballerina1.jpeg', 'PHOTO', 'Gel', 'BALLERINE'),
    ('Ballerine 2', '/gallery/ballerina2.mp4', 'VIDEO', 'Gel', 'BALLERINE'),
    ('Ballerine 3', '/gallery/ballerina3.mp4', 'VIDEO', 'Gel', 'BALLERINE'),
    ('Carrée 1', '/gallery/square1.jpeg', 'PHOTO', 'Gel', 'CARRE'),
    ('Carrée 2', '/gallery/square2.jpeg', 'PHOTO', 'Gel', 'CARRE'),
    ('Carrée 3', '/gallery/square3.jpeg', 'PHOTO', 'Gel', 'CARRE'),
    ('Carrée 4', '/gallery/square4.mp4', 'VIDEO', 'Gel', 'CARRE'),
    ('Stiletto 1', '/gallery/styletto1.mp4', 'VIDEO', 'Gel', 'STILETTO'),
    ('Stiletto 2', '/gallery/styletto2.mp4', 'VIDEO', 'Gel', 'STILETTO');