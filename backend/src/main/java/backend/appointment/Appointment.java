package backend.appointment;

import backend.gallery.GalleryItem;
import backend.gallery.NailShape;
import backend.prestation.Prestation;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;

@Entity
@Table(name = "appointment")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "prestation_id")
    private Prestation prestation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "gallery_item_id")
    private GalleryItem galleryItem;

    @Enumerated(EnumType.STRING)
    @Column(name = "nail_shape")
    private NailShape nailShape;

    @Column(name = "inspiration_url")
    private String inspirationUrl;

    @Column(name = "client_name")
    private String clientName;

    @Column(name = "client_email")
    private String clientEmail;

    @Column(name = "client_phone")
    private String clientPhone;

    @Column(name = "notes")
    private String notes;

    @Column(name = "start_at")
    private OffsetDateTime startAt;

    @Column(name = "end_at")
    private OffsetDateTime endAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private AppointmentStatus status;

    @Column(name = "created_at", insertable = false, updatable = false)
    private OffsetDateTime createdAt;

    protected Appointment() {
    }

    public Appointment(Prestation prestation, GalleryItem galleryItem, NailShape nailShape,
                       String inspirationUrl, String clientName, String clientEmail,
                       String clientPhone, String notes, OffsetDateTime startAt,
                       OffsetDateTime endAt) {
        this.prestation = prestation;
        this.galleryItem = galleryItem;
        this.nailShape = nailShape;
        this.inspirationUrl = inspirationUrl;
        this.clientName = clientName;
        this.clientEmail = clientEmail;
        this.clientPhone = clientPhone;
        this.notes = notes;
        this.startAt = startAt;
        this.endAt = endAt;
        this.status = AppointmentStatus.PENDING;
    }
    public void changeStatus(AppointmentStatus next) {
        boolean allowed = switch (this.status) {
            case PENDING -> next == AppointmentStatus.CONFIRMED || next == AppointmentStatus.CANCELLED;
            case CONFIRMED -> next == AppointmentStatus.CANCELLED || next == AppointmentStatus.COMPLETED;
            case CANCELLED, COMPLETED -> false;
        };
        if (!allowed) {
            throw new IllegalStateException(
                    "Passage impossible de " + this.status + " à " + next);
        }
        this.status = next;
    }
    public Long getId() { return id; }
    public Prestation getPrestation() { return prestation; }
    public GalleryItem getGalleryItem() { return galleryItem; }
    public NailShape getNailShape() { return nailShape; }
    public String getInspirationUrl() { return inspirationUrl; }
    public String getClientName() { return clientName; }
    public String getClientEmail() { return clientEmail; }
    public String getClientPhone() { return clientPhone; }
    public String getNotes() { return notes; }
    public OffsetDateTime getStartAt() { return startAt; }
    public OffsetDateTime getEndAt() { return endAt; }
    public AppointmentStatus getStatus() { return status; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}