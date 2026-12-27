package com.se113.movie_ticket_ms.modules.payment;

import com.se113.movie_ticket_ms.modules.payment.application.PaymentOperations;
import com.se113.movie_ticket_ms.modules.payment.application.PaymentProvider;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/** Lab02 v1 (MTMS_Lab02_Unit_Test_Cases_v1.xls) F07. Evidence matching is pure in-memory logic. */
class Lab03PaymentMatchesTests {
    private static final UUID PA1 = UUID.fromString("00000000-0000-0000-0000-0000000000a1");
    private static final UUID B1 = UUID.fromString("00000000-0000-0000-0000-0000000000b1");
    private static final Instant OCCURRED = Instant.parse("2026-12-20T10:00:00Z");
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final PaymentOperations operations = new PaymentOperations(jdbc);
    private final PaymentOperations.Attempt attempt = new PaymentOperations.Attempt(PA1, B1, UUID.randomUUID(),
        "FAKE", "TEST", "BANK_TRANSFER", new BigDecimal("100000"), "VND", new BigDecimal("100000"),
        "VND", BigDecimal.ONE, "FIXTURE", OCCURRED, "PENDING", true, "O1", null, OCCURRED, null, null);

    private PaymentProvider.Evidence evidence(String status, BigDecimal amount, String capture, Instant occurred) {
        return new PaymentProvider.Evidence("EV1", PA1, B1, "O1", capture, amount, "VND", "TEST", status, occurred);
    }

    @Test void f07Utc01_acceptsCompleteSuccessEvidence() {
        assertTrue(operations.matches(attempt, evidence("SUCCESS", new BigDecimal("100000"), "CAP1", OCCURRED)));
        verifyNoInteractions(jdbc);
    }

    @Test void f07Utc02_acceptsFailedEvidenceWithoutCapture() {
        assertTrue(operations.matches(attempt, evidence("FAILED", new BigDecimal("100000"), null, null)));
        verifyNoInteractions(jdbc);
    }

    @Test void f07Utc03_rejectsWrongAmount() {
        assertFalse(operations.matches(attempt, evidence("SUCCESS", new BigDecimal("99999"), "CAP1", OCCURRED)));
    }

    @Test void f07Utc04_rejectsSuccessWithoutOccurrenceTime() {
        assertFalse(operations.matches(attempt, evidence("SUCCESS", new BigDecimal("100000"), "CAP1", null)));
    }

    @Test void f07Utc05_rejectsUnknownStatus() {
        assertFalse(operations.matches(attempt, evidence("UNKNOWN_CODE", new BigDecimal("100000"), null, null)));
    }

    @Test void f07Utc06_rejectsMissingAmount() {
        assertFalse(operations.matches(attempt, evidence("FAILED", null, null, null)));
    }
}
