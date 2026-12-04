package backend.appointment;

import backend.gallery.GalleryItem;
import backend.gallery.GalleryItemRepository;
import backend.prestation.Prestation;
import backend.prestation.PrestationRepository;
import java.time.OffsetDateTime;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AppointmentService {

    private final AppointmentRepository appointments;
    private final PrestationRepository prestations;
    private final GalleryItemRepository gallery;

    public AppointmentService(AppointmentRepository appointments,
                              PrestationRepository prestations,
                              GalleryItemRepository gallery) {
        this.appointments = appointments;
        this.prestations = prestations;
        this.gallery = gallery;
    }

    @Transactional
    public AppointmentResponse create(AppointmentRequest request) {
        Prestation prestation = prestations.findById(request.prestationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Prestation introuvable"));

        GalleryItem galleryItem = null;
        if (request.galleryItemId() != null) {
            galleryItem = gallery.findById(request.galleryItemId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Modèle introuvable"));
        }

        OffsetDateTime endAt = request.startAt().plusMinutes(prestation.getDurationMinutes());

        Appointment appointment = new Appointment(
                prestation,
                galleryItem,
                request.nailShape(),
                request.inspirationUrl(),
                request.clientName(),
                request.clientEmail(),
                request.clientPhone(),
                request.notes(),
                request.startAt(),
                endAt);

        try {
            return AppointmentResponse.from(appointments.saveAndFlush(appointment));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau n'est plus disponible");
        }
    }
}