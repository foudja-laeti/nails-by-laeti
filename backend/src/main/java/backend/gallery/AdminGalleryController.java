package backend.gallery;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/gallery")
public class AdminGalleryController {

    private final AdminGalleryService service;

    public AdminGalleryController(AdminGalleryService service) {
        this.service = service;
    }

    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public GalleryItem create(@RequestParam("file") MultipartFile file,
                              @RequestParam("title") String title,
                              @RequestParam("shape") NailShape shape,
                              @RequestParam(value = "category", defaultValue = "Gel") String category) {
        return service.create(file, title, shape, category);
    }

    @PutMapping("/{id}")
    public GalleryItem update(@PathVariable Long id, @Valid @RequestBody GalleryUpdateRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}