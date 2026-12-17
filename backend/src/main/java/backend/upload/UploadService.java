package backend.upload;

import backend.gallery.MediaType;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UploadService {

    private static final Logger log = LoggerFactory.getLogger(UploadService.class);
    private static final String PREFIX = "/uploads/";
    private static final long MB = 1024L * 1024L;
    private static final long MAX_INSPIRATION_BYTES = 5 * MB;
    private static final long MAX_GALLERY_PHOTO_BYTES = 10 * MB;
    private static final long MAX_GALLERY_VIDEO_BYTES = 50 * MB;

    public record StoredFile(String url, MediaType mediaType) {
    }

    private record Detected(String extension, MediaType mediaType) {
    }

    private final Path root;

    public UploadService(@Value("${app.upload-dir}") String uploadDir) {
        this.root = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file) {
        Detected detected = detect(file);
        if (detected.mediaType() != MediaType.PHOTO) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Formats acceptés : JPG, PNG, WebP");
        }
        if (file.getSize() > MAX_INSPIRATION_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Photo trop lourde (5 Mo maximum)");
        }
        return write(file, detected.extension());
    }

    public StoredFile storeGalleryMedia(MultipartFile file) {
        Detected detected = detect(file);
        long limit = detected.mediaType() == MediaType.VIDEO ? MAX_GALLERY_VIDEO_BYTES : MAX_GALLERY_PHOTO_BYTES;
        if (file.getSize() > limit) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "Fichier trop lourd (" + (limit / MB) + " Mo maximum)");
        }
        return new StoredFile(write(file, detected.extension()), detected.mediaType());
    }

    public void delete(String url) {
        if (url == null || !url.startsWith(PREFIX)) {
            return;
        }
        Path target = root.resolve(url.substring(PREFIX.length())).normalize();
        if (!target.startsWith(root)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            log.warn("Suppression du fichier impossible : {}", target.getFileName(), e);
        }
    }

    private String write(MultipartFile file, String extension) {
        String filename = UUID.randomUUID() + "." + extension;
        try (InputStream in = file.getInputStream()) {
            Files.createDirectories(root);
            Files.copy(in, root.resolve(filename));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Enregistrement impossible");
        }
        return PREFIX + filename;
    }

    private Detected detect(MultipartFile file) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier vide");
        }
        byte[] header;
        try (InputStream in = file.getInputStream()) {
            header = in.readNBytes(12);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier illisible");
        }
        if (startsWith(header, 0xFF, 0xD8, 0xFF)) {
            return new Detected("jpg", MediaType.PHOTO);
        }
        if (startsWith(header, 0x89, 0x50, 0x4E, 0x47)) {
            return new Detected("png", MediaType.PHOTO);
        }
        if (header.length >= 12
                && startsWith(header, 0x52, 0x49, 0x46, 0x46)
                && ascii(header, 8).equals("WEBP")) {
            return new Detected("webp", MediaType.PHOTO);
        }
        if (header.length >= 12 && ascii(header, 4).equals("ftyp")) {
            return new Detected("mp4", MediaType.VIDEO);
        }
        throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Format non accepté");
    }

    private static String ascii(byte[] data, int offset) {
        return new String(data, offset, 4, StandardCharsets.US_ASCII);
    }

    private static boolean startsWith(byte[] data, int... prefix) {
        if (data.length < prefix.length) {
            return false;
        }
        for (int i = 0; i < prefix.length; i++) {
            if ((data[i] & 0xFF) != prefix[i]) {
                return false;
            }
        }
        return true;
    }
}