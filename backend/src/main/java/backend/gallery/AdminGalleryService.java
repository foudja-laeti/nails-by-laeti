package backend.gallery;

import backend.appointment.AppointmentRepository;
import backend.upload.UploadService;
import backend.upload.UploadService.StoredFile;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminGalleryService {

    private final GalleryItemRepository gallery;
    private final AppointmentRepository appointments;
    private final UploadService uploads;

    public AdminGalleryService(GalleryItemRepository gallery,
                               AppointmentRepository appointments,
                               UploadService uploads) {
        this.gallery = gallery;
        this.appointments = appointments;
        this.uploads = uploads;
    }

    @Transactional
    public GalleryItem create(MultipartFile file, String title, NailShape shape, String category) {
        String cleanTitle = clean(title, 150, "Titre");
        String cleanCategory = clean(category, 50, "Catégorie");
        StoredFile stored = uploads.storeGalleryMedia(file);
        try {
            return gallery.saveAndFlush(
                    new GalleryItem(cleanTitle, stored.url(), stored.mediaType(), cleanCategory, shape));
        } catch (RuntimeException e) {
            uploads.delete(stored.url());
            throw e;
        }
    }

    @Transactional
    public GalleryItem update(Long id, GalleryUpdateRequest request) {
        GalleryItem item = find(id);
        item.update(request.title().trim(), request.category().trim(), request.shape());
        return item;
    }

    @Transactional
    public void delete(Long id) {
        GalleryItem item = find(id);
        appointments.detachGalleryItem(id);
        gallery.delete(item);
        gallery.flush();
        uploads.delete(item.getMediaUrl());
    }

    private GalleryItem find(Long id) {
        return gallery.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réalisation introuvable"));
    }

    private static String clean(String value, int max, String label) {
        String trimmed = value == null ? "" : value.trim();
        if (trimmed.isEmpty() || trimmed.length() > max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    label + " invalide (1 à " + max + " caractères)");
        }
        return trimmed;
    }
}