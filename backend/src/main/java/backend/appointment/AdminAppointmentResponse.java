package backend.appointment;

import backend.gallery.NailShape;
import java.time.OffsetDateTime;

public record AdminAppointmentResponse(
        Long id,
        String prestationName,
        int priceCents,
        String clientName,
        String clientEmail,
        String clientPhone,
        String notes,
        NailShape nailShape,
        String modelTitle,
        String modelUrl,
        String inspirationUrl,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        AppointmentStatus status,
        OffsetDateTime createdAt) {

    public static AdminAppointmentResponse from(Appointment a) {
        return new AdminAppointmentResponse(
                a.getId(),
                a.getPrestation().getName(),
                a.getPrestation().getPriceCents(),
                a.getClientName(),
                a.getClientEmail(),
                a.getClientPhone(),
                a.getNotes(),
                a.getNailShape(),
                a.getGalleryItem() != null ? a.getGalleryItem().getTitle() : null,
                a.getGalleryItem() != null ? a.getGalleryItem().getMediaUrl() : null,
                a.getInspirationUrl(),
                a.getStartAt(),
                a.getEndAt(),
                a.getStatus(),
                a.getCreatedAt());
    }
}