package backend.appointment;

import java.time.OffsetDateTime;

public record AppointmentResponse(
        Long id,
        String prestationName,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        AppointmentStatus status) {

    public static AppointmentResponse from(Appointment appointment) {
        return new AppointmentResponse(
                appointment.getId(),
                appointment.getPrestation().getName(),
                appointment.getStartAt(),
                appointment.getEndAt(),
                appointment.getStatus());
    }
}