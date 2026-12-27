package com.se113.movie_ticket_ms.modules.identity;

import com.se113.movie_ticket_ms.modules.identity.application.IdentityException;
import com.se113.movie_ticket_ms.modules.identity.application.IdentityMail;
import com.se113.movie_ticket_ms.modules.identity.application.IdentityService;
import com.se113.movie_ticket_ms.modules.identity.domain.Account;
import com.se113.movie_ticket_ms.modules.identity.infrastructure.IdentityRepository;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Lab02 v1 (MTMS_Lab02_Unit_Test_Cases_v1.xls) F05-F06. Mocked collaborators isolate the service branches. */
class Lab03IdentityTests {
    private static final UUID ACCOUNT_ID = UUID.fromString("00000000-0000-0000-0000-0000000000a1");
    private static final UUID CHALLENGE_ID = UUID.fromString("00000000-0000-0000-0000-0000000000c1");
    private static final String EMAIL = "an@example.test";
    private final IdentityRepository accounts = mock(IdentityRepository.class);
    private final PasswordEncoder passwords = mock(PasswordEncoder.class);
    private final IdentityMail mail = mock(IdentityMail.class);
    private final IdentityService identity = new IdentityService(accounts, passwords, mail);

    private Account account(String status, Instant verifiedAt) {
        return new Account(ACCOUNT_ID, EMAIL, "hash", "An", "CUSTOMER", status, verifiedAt, Instant.EPOCH);
    }

    private void registrationFixture() {
        when(accounts.now()).thenReturn(Instant.EPOCH);
        when(passwords.encode(anyString())).thenReturn("challenge-hash");
        when(passwords.encode("Password1")).thenReturn("password-hash");
        when(accounts.create(EMAIL, "password-hash", "An", false, Instant.EPOCH))
            .thenReturn(account("PENDING_VERIFICATION", null));
        when(accounts.challenge(eq(ACCOUNT_ID), eq(EMAIL), anyString(), eq(Instant.EPOCH)))
            .thenReturn(CHALLENGE_ID);
    }

    @Test void f05Utc01_registersNormalizedEmailAndSendsSixDigits() {
        registrationFixture();
        assertEquals(CHALLENGE_ID, identity.register("An", " AN@EXAMPLE.TEST ", "Password1"));
        verify(accounts).lockKeys("email:" + EMAIL);
        verify(accounts).create(EMAIL, "password-hash", "An", false, Instant.EPOCH);
        verify(accounts).challenge(eq(ACCOUNT_ID), eq(EMAIL), anyString(), eq(Instant.EPOCH));
        verify(mail).verification(eq(EMAIL), matches("[0-9]{6}"));
    }

    @Test void f05Utc02_existingEmailIsRejectedBeforeCreate() {
        when(accounts.byEmail(EMAIL)).thenReturn(Optional.of(account("ACTIVE", Instant.EPOCH)));
        var error = assertThrows(IdentityException.class, () -> identity.register("An", EMAIL, "Password1"));
        assertEquals(409, error.status());
        assertEquals("EMAIL_EXISTS", error.code());
        verify(accounts, never()).create(any(), any(), any(), anyBoolean(), any());
        verifyNoInteractions(mail);
    }

    @Test void f05Utc03_shortPasswordIsRejectedBeforeCreate() {
        var error = assertThrows(IdentityException.class, () -> identity.register("An", EMAIL, "short1"));
        assertEquals(400, error.status());
        assertEquals("INVALID_PASSWORD", error.code());
        verify(accounts, never()).create(any(), any(), any(), anyBoolean(), any());
        verifyNoInteractions(mail);
    }

    @Test void f05Utc04_mailFailurePropagates() {
        registrationFixture();
        doThrow(new IdentityMail.DeliveryUnavailable()).when(mail).verification(eq(EMAIL), anyString());
        assertThrows(IdentityMail.DeliveryUnavailable.class, () -> identity.register("An", EMAIL, "Password1"));
        verify(accounts).create(EMAIL, "password-hash", "An", false, Instant.EPOCH);
        verify(mail).verification(eq(EMAIL), matches("[0-9]{6}"));
    }

    @Test void f06Utc01_returnsVerifiedActiveAccount() {
        var active = account("ACTIVE", Instant.EPOCH);
        when(accounts.byEmail(EMAIL)).thenReturn(Optional.of(active));
        when(passwords.matches("Password1", "hash")).thenReturn(true);
        assertEquals(active, identity.authenticate("AN@example.test", "Password1"));
    }

    @Test void f06Utc02_missingEmailIsRejected() {
        var error = assertThrows(IdentityException.class, () -> identity.authenticate("absent@example.test", "Password1"));
        assertEquals(401, error.status());
        assertEquals("INVALID_CREDENTIALS", error.code());
    }

    @Test void f06Utc03_suspendedAccountIsRejected() {
        when(accounts.byEmail(EMAIL)).thenReturn(Optional.of(account("SUSPENSE", Instant.EPOCH)));
        when(passwords.matches("Password1", "hash")).thenReturn(true);
        var error = assertThrows(IdentityException.class, () -> identity.authenticate(EMAIL, "Password1"));
        assertEquals(403, error.status());
        assertEquals("ACCOUNT_SUSPENDED", error.code());
    }

    @Test void f06Utc04_unverifiedAccountIsRejected() {
        when(accounts.byEmail(EMAIL)).thenReturn(Optional.of(account("PENDING_VERIFICATION", null)));
        when(passwords.matches("Password1", "hash")).thenReturn(true);
        var error = assertThrows(IdentityException.class, () -> identity.authenticate(EMAIL, "Password1"));
        assertEquals(403, error.status());
        assertEquals("EMAIL_NOT_VERIFIED", error.code());
    }

    @Test void f06Utc05_passwordAbove72BytesIsRejected() {
        when(accounts.byEmail(EMAIL)).thenReturn(Optional.of(account("ACTIVE", Instant.EPOCH)));
        var error = assertThrows(IdentityException.class, () -> identity.authenticate(EMAIL, "x".repeat(73)));
        assertEquals(401, error.status());
        assertEquals("INVALID_CREDENTIALS", error.code());
        verify(passwords).matches("invalid-password", "hash");
    }
}
