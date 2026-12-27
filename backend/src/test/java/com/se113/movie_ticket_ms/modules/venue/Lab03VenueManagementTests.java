package com.se113.movie_ticket_ms.modules.venue;

import com.se113.movie_ticket_ms.modules.venue.application.VenueManagement;
import com.se113.movie_ticket_ms.modules.venue.infrastructure.VenueManagementRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Lab02 v1 (MTMS_Lab02_Unit_Test_Cases_v1.xls) F10-F12. Repository is mocked; transaction and SQL guards need separate integration tests. */
class Lab03VenueManagementTests {
    private static final UUID H1 = UUID.fromString("00000000-0000-0000-0000-0000000000a1");
    private static final UUID C1 = UUID.fromString("00000000-0000-0000-0000-0000000000b1");
    private static final UUID C2 = UUID.fromString("00000000-0000-0000-0000-0000000000b2");
    private static final UUID L1 = UUID.fromString("00000000-0000-0000-0000-0000000000c1");
    private static final UUID L2 = UUID.fromString("00000000-0000-0000-0000-0000000000c2");
    private final VenueManagementRepository repository = mock(VenueManagementRepository.class);
    private final VenueManagement venue = new VenueManagement(repository);

    private VenueManagement.Hall hall(UUID layout, Instant locked) {
        return new VenueManagement.Hall(H1, C1, layout, "Hall A", locked, 2);
    }

    private VenueManagement.CinemaInput cinema(String name, String opens, String closes) {
        return new VenueManagement.CinemaInput(L1, name, "Địa chỉ A", new BigDecimal(opens), new BigDecimal(closes));
    }

    @Test void f10Utc01_assignsNewLayoutToUnlockedHall() {
        when(repository.hall(H1, true)).thenReturn(hall(L1, null));
        when(repository.hall(H1, false)).thenReturn(hall(L2, null));
        var actual = venue.assign(H1, new VenueManagement.LayoutInput(C1, L2));
        assertEquals(H1, actual.id());
        assertEquals(L2, actual.layoutId());
        verify(repository).requireLayout(L2);
        verify(repository).assign(H1, L2);
    }

    @Test void f10Utc02_sameLayoutRetryWorksEvenAfterLock() {
        when(repository.hall(H1, true)).thenReturn(hall(L1, Instant.EPOCH));
        var actual = venue.assign(H1, new VenueManagement.LayoutInput(C1, L1));
        assertEquals(H1, actual.id());
        assertEquals(L1, actual.layoutId());
        verify(repository, never()).assign(any(), any());
    }

    @Test void f10Utc03_rejectsWrongCinema() {
        when(repository.hall(H1, true)).thenReturn(hall(L1, null));
        assertEquals("Hall does not belong to the selected Cinema.", assertThrows(VenueManagement.Conflict.class,
            () -> venue.assign(H1, new VenueManagement.LayoutInput(C2, L2))).getMessage());
        verify(repository, never()).assign(any(), any());
    }

    @Test void f10Utc04_rejectsChangedLayoutAfterLock() {
        when(repository.hall(H1, true)).thenReturn(hall(L1, Instant.EPOCH));
        assertEquals("Hall layout is permanently locked after its first Showtime.", assertThrows(VenueManagement.Conflict.class,
            () -> venue.assign(H1, new VenueManagement.LayoutInput(C1, L2))).getMessage());
        verify(repository, never()).assign(any(), any());
    }

    @Test void f10Utc05_rejectsMissingLayout() {
        when(repository.hall(H1, true)).thenReturn(hall(L1, null));
        doThrow(new VenueManagement.Missing()).when(repository).requireLayout(L2);
        assertThrows(VenueManagement.Missing.class, () -> venue.assign(H1, new VenueManagement.LayoutInput(C1, L2)));
        verify(repository, never()).assign(any(), any());
    }

    @Test void f11Utc01_savesCinemaWithPositiveOffsets() {
        var stored = new VenueManagement.Cinema(C1, L1, "Cinema A", "Địa chỉ A", 30, 15);
        when(repository.saveCinema(C1, L1, "Cinema A", "Địa chỉ A", 30, 15)).thenReturn(stored);
        var actual = venue.saveCinema(C1, cinema("Cinema A", "30", "15"));
        assertEquals(C1, actual.id());
        assertEquals(30, actual.opensBeforeMinutes());
        assertEquals(15, actual.closesAfterMinutes());
        verify(repository).requireLocation(L1);
        verify(repository).saveCinema(C1, L1, "Cinema A", "Địa chỉ A", 30, 15);
    }

    @Test void f11Utc02_acceptsZeroOffsets() {
        var stored = new VenueManagement.Cinema(C1, L1, "Cinema A", "Địa chỉ A", 0, 0);
        when(repository.saveCinema(C1, L1, "Cinema A", "Địa chỉ A", 0, 0)).thenReturn(stored);
        var actual = venue.saveCinema(C1, cinema("Cinema A", "0", "0"));
        assertEquals(0, actual.opensBeforeMinutes());
        assertEquals(0, actual.closesAfterMinutes());
        verify(repository).saveCinema(C1, L1, "Cinema A", "Địa chỉ A", 0, 0);
    }

    @Test void f11Utc03_rejectsNegativeOffset() {
        assertThrows(VenueManagement.Invalid.class, () -> venue.saveCinema(C1, cinema("Cinema A", "-1", "15")));
        verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());
    }

    @Test void f11Utc04_rejectsFractionalOffset() {
        assertThrows(VenueManagement.Invalid.class, () -> venue.saveCinema(C1, cinema("Cinema A", "30.5", "15")));
        verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());
    }

    @Test void f11Utc05_rejectsMissingLocation() {
        doThrow(new VenueManagement.Missing()).when(repository).requireLocation(L1);
        assertThrows(VenueManagement.Missing.class, () -> venue.saveCinema(C1, cinema("Cinema A", "30", "15")));
        verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());
    }

    @Test void f11Utc06_rejectsBlankCinemaName() {
        var input = cinema(" ", "30", "15");
        assertThrows(VenueManagement.Invalid.class, () -> venue.saveCinema(C1, input));
        verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());
    }

    private VenueManagement.Layout layout(String name, List<VenueManagement.Position> positions) {
        return new VenueManagement.Layout(L2, name, positions);
    }

    @Test void f12Utc01_createsTrimmedTwoSeatLayout() {
        when(repository.createLayout(eq("Layout A"), anyList())).thenAnswer(inv -> layout(inv.getArgument(0), inv.getArgument(1)));
        var actual = venue.createLayout(new VenueManagement.CreateLayoutInput("  Layout A   ", List.of("M13", "A1")));
        assertEquals("Layout A", actual.name());
        assertEquals(List.of("A1", "M13"), actual.positions().stream().map(VenueManagement.Position::seatCode).toList());
        assertEquals(new BigDecimal("12"), actual.positions().get(1).x());
        assertEquals(new BigDecimal("12"), actual.positions().get(1).y());
        verify(repository).createLayout(eq("Layout A"), anyList());
    }

    @Test void f12Utc02_createsSingleSeatBoundary() {
        when(repository.createLayout(eq("Layout A"), anyList())).thenAnswer(inv -> layout(inv.getArgument(0), inv.getArgument(1)));
        var actual = venue.createLayout(new VenueManagement.CreateLayoutInput("Layout A", List.of("A1")));
        assertEquals("Layout A", actual.name());
        assertEquals(List.of("A1"), actual.positions().stream().map(VenueManagement.Position::seatCode).toList());
        verify(repository).createLayout(eq("Layout A"), anyList());
    }

    @Test void f12Utc03_rejectsEmptySeatList() {
        assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInput("Layout A", List.of())));
        verify(repository, never()).createLayout(any(), anyList());
    }

    @Test void f12Utc04_rejectsDuplicateSeat() {
        assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInput("Layout A", List.of("A1", "A1"))));
        verify(repository, never()).createLayout(any(), anyList());
    }

    @Test void f12Utc05_rejectsRowOutsideGrid() {
        assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInput("Layout A", List.of("N1"))));
        verify(repository, never()).createLayout(any(), anyList());
    }

    @Test void f12Utc06_rejectsColumnOutsideGrid() {
        assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInput("Layout A", List.of("A14"))));
        verify(repository, never()).createLayout(any(), anyList());
    }
}
