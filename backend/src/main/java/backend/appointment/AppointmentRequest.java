package backend.appointment;

import backend.gallery.NailShape;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;
import jakarta.validation.constraints.Pattern;
public record AppointmentRequest(
        @NotNull Long prestationId,
        Long galleryItemId,
        NailShape nailShape,
        @Pattern(regexp = "^/uploads/[A-Za-z0-9-]+\\.(jpg|png|webp)$") String inspirationUrl,
        @NotBlank @Size(max = 100) String clientName,
        @NotBlank @Email @Size(max = 150) String clientEmail,
        @NotBlank @Size(max = 30) String clientPhone,
        @Size(max = 500) String notes,
        @NotNull @Future OffsetDateTime startAt) {
}