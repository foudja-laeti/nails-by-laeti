package backend.notification;

import backend.appointment.AppointmentCreatedEvent;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class AppointmentNotifier {

    private static final Logger log = LoggerFactory.getLogger(AppointmentNotifier.class);
    private static final ZoneId ZONE = ZoneId.of("Europe/Paris");
    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("EEEE d MMMM yyyy 'à' HH'h'mm", Locale.FRENCH);

    private final JavaMailSender mailSender;
    private final String from;
    private final String owner;
    private final String publicUrl;

    public AppointmentNotifier(JavaMailSender mailSender,
                               @Value("${app.mail.from}") String from,
                               @Value("${app.mail.owner}") String owner,
                               @Value("${app.public-url}") String publicUrl) {
        this.mailSender = mailSender;
        this.from = from;
        this.owner = owner;
        this.publicUrl = publicUrl;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCreated(AppointmentCreatedEvent event) {
        log.info("Notification : envoi de l'e-mail pour le rendez-vous {}", event.id());
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(owner);
            message.setReplyTo(event.clientEmail());
            message.setSubject("Nouvelle demande de rendez-vous : "
                    + event.clientName().replaceAll("[\\r\\n]+", " "));
            message.setText(buildBody(event));
            mailSender.send(message);
            log.info("Notification : e-mail accepté par le serveur pour le rendez-vous {}", event.id());
        } catch (Exception e) {
            log.error("Envoi de l'e-mail impossible pour le rendez-vous {}", event.id(), e);
        }
    }

    private String buildBody(AppointmentCreatedEvent event) {
        String inspiration = event.inspirationUrl() == null ? null : publicUrl + event.inspirationUrl();
        return """
                Nouvelle demande de rendez-vous (n° %d)

                Prestation : %s
                Date : %s

                Cliente : %s
                Téléphone : %s
                E-mail : %s

                Forme souhaitée : %s
                Modèle choisi : %s
                Photo d'inspiration : %s
                Précisions : %s
                """.formatted(
                event.id(),
                event.prestationName(),
                event.startAt().atZoneSameInstant(ZONE).format(DATE_FORMAT),
                event.clientName(),
                event.clientPhone(),
                event.clientEmail(),
                valueOrDash(event.nailShape()),
                valueOrDash(event.modelTitle()),
                valueOrDash(inspiration),
                valueOrDash(event.notes()));
    }

    private static String valueOrDash(String value) {
        return value == null || value.isBlank() ? "-" : value;
    }
}