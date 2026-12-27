package com.se113.movie_ticket_ms.modules.tickets;

import com.se113.movie_ticket_ms.modules.tickets.infrastructure.TicketQrTokens;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HexFormat;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Lab02 v1 (MTMS_Lab02_Unit_Test_Cases_v1.xls) F08-F09. Uses a synthetic key only. */
class Lab03TicketQrTokensTests {
    private final String keys = "{\"v1\":\"" + Base64.getEncoder().encodeToString(new byte[32]) + "\"}";
    private final TicketQrTokens qr = new TicketQrTokens(keys);

    @Test void f08Utc01_issuesRecoverableVersionedToken() throws Exception {
        var issued = qr.issue("v1");
        assertEquals("v1", issued.keyVersion());
        assertNotNull(issued.ciphertext());
        assertTrue(issued.ciphertext().length >= 29);
        assertTrue(issued.hash().matches("[a-f0-9]{64}"));
        String token = qr.recover(issued.ciphertext(), "v1", issued.hash());
        assertNotNull(token);
        assertEquals(issued.hash(), HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
            .digest(token.getBytes(StandardCharsets.UTF_8))));
    }

    @Test void f08Utc02_rejectsMissingVersion() {
        assertEquals("Ticket issuance key unavailable", assertThrows(IllegalStateException.class,
            () -> qr.issue("v2")).getMessage());
    }

    @Test void f08Utc03_rejectsShortKey() {
        var shortKey = new TicketQrTokens("{\"v1\":\"" + Base64.getEncoder().encodeToString(new byte[16]) + "\"}");
        assertThrows(IllegalStateException.class, () -> shortKey.issue("v1"));
    }

    @Test void f08Utc04_rejectsMissingVersionInput() {
        assertThrows(IllegalStateException.class, () -> qr.issue(null));
    }

    @Test void f09Utc01_recoversOriginalToken() {
        var issued = qr.issue("v1");
        assertNotNull(qr.recover(issued.ciphertext(), "v1", issued.hash()));
    }

    @Test void f09Utc02_missingKeyReturnsNull() {
        var issued = qr.issue("v1");
        assertNull(new TicketQrTokens("{}").recover(issued.ciphertext(), "v1", issued.hash()));
    }

    @Test void f09Utc03_tamperedCiphertextReturnsNull() {
        var issued = qr.issue("v1");
        var tampered = issued.ciphertext().clone();
        tampered[tampered.length - 1] ^= 1;
        assertNull(qr.recover(tampered, "v1", issued.hash()));
    }

    @Test void f09Utc04_wrongHashReturnsNull() {
        var issued = qr.issue("v1");
        assertNull(qr.recover(issued.ciphertext(), "v1", "00".repeat(32)));
    }

    @Test void f09Utc05_shortCiphertextReturnsNull() {
        var issued = qr.issue("v1");
        assertNull(qr.recover(new byte[28], "v1", issued.hash()));
    }
}
