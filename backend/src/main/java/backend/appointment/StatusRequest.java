package backend.appointment;

import jakarta.validation.constraints.NotNull;

public record StatusRequest(@NotNull AppointmentStatus status) {
}