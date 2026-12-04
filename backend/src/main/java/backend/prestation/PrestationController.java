package backend.prestation;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}