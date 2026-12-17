package backend.appointment;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminAppointmentService {

    private final AppointmentRepository appointments;

    public AdminAppointmentService(AppointmentRepository appointments) {
        this.appointments = appointments;
    }

    @Transactional(readOnly = true)
    public List<AdminAppointmentResponse> list() {
        return appointments.findAllByOrderByStartAtDesc().stream()
                .map(AdminAppointmentResponse::from)
                .toList();
    }

    @Transactional
    public AdminAppointmentResponse changeStatus(Long id, AppointmentStatus next) {
        Appointment appointment = appointments.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Demande introuvable"));
        try {
            appointment.changeStatus(next);
        } catch (IllegalStateException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, e.getMessage());
        }
        return AdminAppointmentResponse.from(appointment);
    }
}