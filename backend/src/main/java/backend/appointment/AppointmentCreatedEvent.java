package backend.appointment;

import java.time.OffsetDateTime;

public record AppointmentCreatedEvent(
        Long id,
        String prestationName,
        String clientName,
        String clientEmail,
        String clientPhone,
        String notes,
        String nailShape,
        String modelTitle,
        String inspirationUrl,
        OffsetDateTime startAt) {
}