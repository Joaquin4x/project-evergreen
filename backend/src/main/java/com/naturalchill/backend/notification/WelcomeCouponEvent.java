package com.naturalchill.backend.notification;

/** Se creó una cuenta con su cupón de bienvenida. */
public record WelcomeCouponEvent(String email, String firstName, String code, int percent) {
}
