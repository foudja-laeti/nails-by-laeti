package backend.appointment;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/appointments")
public class AdminAppointmentController {

    private final AdminAppointmentService service;

    public AdminAppointmentController(AdminAppointmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<AdminAppointmentResponse> list() {
        return service.list();
    }

    @PatchMapping("/{id}/status")
    public AdminAppointmentResponse changeStatus(@PathVariable Long id,
                                                 @Valid @RequestBody StatusRequest request) {
        return service.changeStatus(id, request.status());
    }
}