package backend.gallery;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;

@Entity
@Table(name = "gallery_item")
public class GalleryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title")
    private String title;

    @Column(name = "media_url")
    private String mediaUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "media_type")
    private MediaType mediaType;

    @Column(name = "category")
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(name = "shape")
    private NailShape shape;

    @Column(name = "created_at", insertable = false, updatable = false)
    private OffsetDateTime createdAt;

    protected GalleryItem() {
    }

    public GalleryItem(String title, String mediaUrl, MediaType mediaType, String category, NailShape shape) {
        this.title = title;
        this.mediaUrl = mediaUrl;
        this.mediaType = mediaType;
        this.category = category;
        this.shape = shape;
    }

    public void update(String title, String category, NailShape shape) {
        this.title = title;
        this.category = category;
        this.shape = shape;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getMediaUrl() { return mediaUrl; }
    public MediaType getMediaType() { return mediaType; }
    public String getCategory() { return category; }
    public NailShape getShape() { return shape; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}