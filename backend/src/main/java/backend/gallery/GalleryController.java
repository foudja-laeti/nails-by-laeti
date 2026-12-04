package backend.gallery;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/gallery")
public class GalleryController {

    private final GalleryItemRepository repository;

    public GalleryController(GalleryItemRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<GalleryItem> list() {
        return repository.findAllByOrderByCreatedAtDesc();
    }
}