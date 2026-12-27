package com.se113.movie_ticket_ms.modules.booking;

import com.se113.movie_ticket_ms.modules.booking.application.BookingSettings;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Lab02 v1 (MTMS_Lab02_Unit_Test_Cases_v1.xls) F01: each method corresponds to one documented UTC. */
class Lab03BookingSettingsTests {
    private static final Instant TIME = Instant.parse("2026-12-20T10:00:00Z");

    @Test void f01Utc01_addsTenMinutes() {
        assertEquals(Instant.parse("2026-12-20T10:10:00Z"), BookingSettings.addMinutes(TIME, 10));
    }

    @Test void f01Utc02_acceptsOneMinuteBoundary() {
        assertEquals(Instant.parse("2026-12-20T10:01:00Z"), BookingSettings.addMinutes(TIME, 1));
    }

    @Test void f01Utc03_rejectsZeroDuration() {
        assertEquals("Duration must be a positive int32 integer.",
            assertThrows(IllegalArgumentException.class, () -> BookingSettings.addMinutes(TIME, 0)).getMessage());
    }

    @Test void f01Utc04_rejectsTimestampOutsidePostgresRange() {
        assertEquals("The resulting time cannot be represented.", assertThrows(IllegalArgumentException.class,
            () -> BookingSettings.addMinutes(Instant.parse("+294276-12-31T23:59:00Z"), 1)).getMessage());
    }
}
