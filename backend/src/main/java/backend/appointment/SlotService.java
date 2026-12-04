package backend.appointment;

import backend.prestation.Prestation;
import backend.prestation.PrestationRepository;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SlotService {

    private static final ZoneId ZONE = ZoneId.of("Europe/Paris");
    private static final int STEP_MINUTES = 30;

    private final AvailabilityRepository availabilities;
    private final AppointmentRepository appointments;
    private final PrestationRepository prestations;

    public SlotService(AvailabilityRepository availabilities,
                       AppointmentRepository appointments,
                       PrestationRepository prestations) {
        this.availabilities = availabilities;
        this.appointments = appointments;
        this.prestations = prestations;
    }

    @Transactional(readOnly = true)
    public List<OffsetDateTime> freeSlots(Long prestationId, LocalDate date) {
        Prestation prestation = prestations.findById(prestationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Prestation introuvable"));
        int duration = prestation.getDurationMinutes();

        ZonedDateTime dayStart = date.atStartOfDay(ZONE);
        ZonedDateTime dayEnd = dayStart.plusDays(1);
        List<Appointment> busy = appointments.findActiveBetween(
                dayStart.toOffsetDateTime(), dayEnd.toOffsetDateTime());

        ZonedDateTime now = ZonedDateTime.now(ZONE);
        List<OffsetDateTime> slots = new ArrayList<>();

        for (Availability window : availabilities.findByDayOfWeek(date.getDayOfWeek().getValue())) {
            ZonedDateTime windowEnd = date.atTime(window.getEndTime()).atZone(ZONE);
            ZonedDateTime start = date.atTime(window.getStartTime()).atZone(ZONE);

            while (!start.plusMinutes(duration).isAfter(windowEnd)) {
                ZonedDateTime end = start.plusMinutes(duration);
                if (start.isAfter(now) && isFree(start, end, busy)) {
                    slots.add(start.toOffsetDateTime());
                }
                start = start.plusMinutes(STEP_MINUTES);
            }
        }
        return slots;
    }

    private boolean isFree(ZonedDateTime start, ZonedDateTime end, List<Appointment> busy) {
        return busy.stream().noneMatch(a ->
                a.getStartAt().isBefore(end.toOffsetDateTime())
                        && a.getEndAt().isAfter(start.toOffsetDateTime()));
    }
}