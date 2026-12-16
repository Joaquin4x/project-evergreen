package com.naturalchill.backend;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {

	/** Hora de la tienda (pedidos, historial, emails), sea cual sea la del servidor. */
	static final String DEFAULT_TIME_ZONE = "America/Montevideo";

	public static void main(String[] args) {
		String zone = System.getenv("APP_TIME_ZONE");
		TimeZone.setDefault(TimeZone.getTimeZone(zone == null || zone.isBlank() ? DEFAULT_TIME_ZONE : zone));
		SpringApplication.run(BackendApplication.class, args);
	}

}
