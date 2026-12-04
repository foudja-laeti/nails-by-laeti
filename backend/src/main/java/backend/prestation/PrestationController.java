package backend.prestation;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;

@RestController
@RequestMapping("/api/prestations")
public class PrestationController {

    private final PrestationRepository repository;

    public PrestationController(PrestationRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Prestation> list() {
        
        return repository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Prestation create(@Valid @RequestBody PrestationRequest request) {
        Prestation prestation = new Prestation(request.name(), request.priceCents(), request.durationMinutes());
        return repository.save(prestation);
    }
}