package com.naturalchill.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/** Habilita @Async: los avisos (por ejemplo WhatsApp) no frenan la respuesta al cliente. */
@Configuration
@EnableAsync
public class AsyncConfig {
}
