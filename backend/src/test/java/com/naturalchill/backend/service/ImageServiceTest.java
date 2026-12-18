package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.UploadedImage;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class ImageServiceTest {

    private static byte[] jpeg(int size) {
        byte[] data = new byte[size];
        data[0] = (byte) 0xFF;
        data[1] = (byte) 0xD8;
        data[2] = (byte) 0xFF;
        return data;
    }

    @Test
    void acceptsJpegUpToTheLimit() {
        assertDoesNotThrow(() -> ImageService.validate(jpeg(UploadedImage.MAX_BYTES)));
        assertThrows(IllegalArgumentException.class, () -> ImageService.validate(jpeg(UploadedImage.MAX_BYTES + 1)));
    }

    @Test
    void rejectsAnythingThatIsNotJpeg() {
        assertThrows(IllegalArgumentException.class, () -> ImageService.validate(new byte[0]));
        assertThrows(IllegalArgumentException.class,
                () -> ImageService.validate("<svg onload=alert(1)>".getBytes(StandardCharsets.UTF_8)));
    }
}
