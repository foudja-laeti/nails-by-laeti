package backend.appointment;

import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("""
            select a from Appointment a
            where a.status in (backend.appointment.AppointmentStatus.PENDING,
                               backend.appointment.AppointmentStatus.CONFIRMED)
              and a.startAt < :to
              and a.endAt > :from
            """)
    List<Appointment> findActiveBetween(@Param("from") OffsetDateTime from,
                                        @Param("to") OffsetDateTime to);

    @EntityGraph(attributePaths = {"prestation", "galleryItem"})
    List<Appointment> findAllByOrderByStartAtDesc();

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Appointment a set a.galleryItem = null where a.galleryItem.id = :id")
    void detachGalleryItem(@Param("id") Long id);
}