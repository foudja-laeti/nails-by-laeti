package backend.gallery;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GalleryUpdateRequest(
        @NotBlank @Size(max = 150) String title,
        @NotBlank @Size(max = 50) String category,
        @NotNull NailShape shape) {
}