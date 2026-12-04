package backend.prestation;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "prestation")
public class Prestation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "price_cents")
    private int priceCents;

    @Column(name = "duration_minutes")
    private int durationMinutes;
        protected Prestation() {
    }

    public Prestation(String name, int priceCents, int durationMinutes) {
        this.name = name;
        this.priceCents = priceCents;
        this.durationMinutes = durationMinutes;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public int getPriceCents() { return priceCents; }
    public int getDurationMinutes() { return durationMinutes; }
}