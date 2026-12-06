package backend.appointment;

import backend.gallery.GalleryItem;
import backend.gallery.GalleryItemRepository;
import backend.prestation.Prestation;
import backend.prestation.PrestationRepository;
import java.time.OffsetDateTime;
import org.springframework.context.ApplicationEventPublisher;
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
    private final ApplicationEventPublisher events;

    public AppointmentService(AppointmentRepository appointments,
                              PrestationRepository prestations,
                              GalleryItemRepository gallery,
                              ApplicationEventPublisher events) {
        this.appointments = appointments;
        this.prestations = prestations;
        this.gallery = gallery;
        this.events = events;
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
            Appointment saved = appointments.saveAndFlush(appointment);
            events.publishEvent(new AppointmentCreatedEvent(
                    saved.getId(),
                    prestation.getName(),
                    request.clientName(),
                    request.clientEmail(),
                    request.clientPhone(),
                    request.notes(),
                    request.nailShape() != null ? request.nailShape().name() : null,
                    galleryItem != null ? galleryItem.getTitle() : null,
                    request.inspirationUrl(),
                    request.startAt()));
            return AppointmentResponse.from(saved);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau n'est plus disponible");
        }
    }
}