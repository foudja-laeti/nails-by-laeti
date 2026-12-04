package backend.prestation;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PrestationRequest(
        @NotBlank @Size(max = 100) String name,
        @Min(0) int priceCents,
        @Min(1) int durationMinutes) {
}