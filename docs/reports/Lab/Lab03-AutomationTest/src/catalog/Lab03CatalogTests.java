package com.se113.movie_ticket_ms.modules.catalog;

import com.se113.movie_ticket_ms.modules.catalog.application.AdminMovies;
import com.se113.movie_ticket_ms.modules.catalog.application.MoviePosters;
import com.se113.movie_ticket_ms.modules.catalog.infrastructure.AdminMovieRepository;
import com.se113.movie_ticket_ms.modules.scheduling.application.MovieSchedules;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Lab02 v1 (MTMS_Lab02_Unit_Test_Cases_v1.xls) F02-F04. Dependencies are mocks; no database or storage is contacted. */
class Lab03CatalogTests {
    private static final UUID M1 = UUID.fromString("00000000-0000-0000-0000-0000000000a1");
    private static final UUID M2 = UUID.fromString("00000000-0000-0000-0000-0000000000a2");
    private static final UUID M3 = UUID.fromString("00000000-0000-0000-0000-0000000000a3");
    private final AdminMovieRepository repository = mock(AdminMovieRepository.class);
    private final MovieSchedules schedules = mock(MovieSchedules.class);
    private final AdminMovies movies = new AdminMovies(repository, schedules);
    private final MoviePosters.Storage storage = mock(MoviePosters.Storage.class);
    private final MoviePosters posters = new MoviePosters(storage);
    private final byte[] png = {(byte) 137, 80, 78, 71, 13, 10, 26, 10, 0};
    private final byte[] jpeg = {(byte) 255, (byte) 216, (byte) 255, 0};

    private AdminMovies.Create movie(String slug, String duration, String poster, List<String> genres) {
        return new AdminMovies.Create("Phim A", slug, "Mô tả phim", new BigDecimal(duration), "P", poster,
            LocalDate.parse("2026-12-20"), genres);
    }

    @Test void f02Utc01_createsMovieAndGenre() {
        var stored = new AdminMovies.Movie(M1, "Phim A", "phim-a", "Mô tả phim", 120, "P",
            "https://example.test/a.jpg", LocalDate.parse("2026-12-20"), "ACTIVE", Instant.EPOCH, List.of("Drama"));
        when(repository.insert(anyString(), anyString(), anyString(), anyInt(), anyString(), anyString(), any())).thenReturn(M1);
        when(repository.find(M1)).thenReturn(Optional.of(stored));
        var actual = movies.create(movie("phim-a", "120", stored.posterUrl(), List.of("Drama")));
        assertEquals(M1, actual.id());
        assertEquals("ACTIVE", actual.status());
        assertEquals("phim-a", actual.slug());
        assertEquals(120, actual.durationMinutes());
        verify(repository).insert("Phim A", "phim-a", "Mô tả phim", 120, "P", stored.posterUrl(), LocalDate.parse("2026-12-20"));
        verify(repository).attachGenre(M1, new AdminMovies.Genre("Drama", "drama"));
    }

    @Test void f02Utc02_rejectsUppercaseSlugBeforeInsert() {
        assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("Phim-A", "120", "https://example.test/a.jpg", List.of("Drama"))));
        verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());
    }

    @Test void f02Utc03_rejectsZeroDurationBeforeInsert() {
        assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("phim-a", "0", "https://example.test/a.jpg", List.of("Drama"))));
        verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());
    }

    @Test void f02Utc04_rejectsFilePosterBeforeInsert() {
        assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("phim-a", "120", "file:///a.jpg", List.of("Drama"))));
        verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());
    }

    @Test void f02Utc05_rejectsEmptyGenresBeforeInsert() {
        assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("phim-a", "120", "https://example.test/a.jpg", List.of())));
        verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());
    }

    @Test void f03Utc01_archivesMovieWithoutFutureShowtime() {
        var archived = new AdminMovies.Movie(M1, "Phim A", "phim-a", "Mô tả phim", 120, "P",
            "https://example.test/a.jpg", LocalDate.parse("2026-12-20"), "ARCHIVED", Instant.EPOCH, List.of("Drama"));
        when(repository.find(M1)).thenReturn(Optional.of(archived));
        assertEquals(archived, movies.archive(M1));
        verify(repository).lock(M1);
        verify(repository).archive(M1);
    }

    @Test void f03Utc02_futureShowtimePreventsArchive() {
        when(schedules.hasFutureScreenings(M2)).thenReturn(true);
        assertThrows(AdminMovies.MovieConflict.class, () -> movies.archive(M2));
        verify(repository).lock(M2);
        verify(repository, never()).archive(any());
    }

    @Test void f03Utc03_missingMoviePreventsArchive() {
        doThrow(new AdminMovies.MissingMovie()).when(repository).lock(M3);
        assertThrows(AdminMovies.MissingMovie.class, () -> movies.archive(M3));
        verify(repository, never()).archive(any());
        verifyNoInteractions(schedules);
    }

    @Test void f04Utc01_uploadsPng() {
        when(storage.put(anyString(), same(png), eq("image/png"))).thenReturn("https://cdn.test/poster.jpg");
        assertEquals("https://cdn.test/poster.jpg", posters.upload(png, "image/png").posterUrl());
        verify(storage).put(matches("[a-f0-9-]{36}\\.png"), same(png), eq("image/png"));
    }

    @Test void f04Utc02_detectsJpegWithGenericMime() {
        when(storage.put(anyString(), same(jpeg), eq("image/jpeg"))).thenReturn("https://cdn.test/poster.jpg");
        assertEquals("https://cdn.test/poster.jpg", posters.upload(jpeg, "application/octet-stream").posterUrl());
        verify(storage).put(matches("[a-f0-9-]{36}\\.jpg"), same(jpeg), eq("image/jpeg"));
    }

    @Test void f04Utc03_rejectsEmptyImage() {
        assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(new byte[0], "image/png"));
        verifyNoInteractions(storage);
    }

    @Test void f04Utc04_rejectsUnsupportedContent() {
        assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(new byte[] {1, 2, 3}, "image/png"));
        verifyNoInteractions(storage);
    }

    @Test void f04Utc05_rejectsMimeMismatch() {
        assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(png, "image/jpeg"));
        verifyNoInteractions(storage);
    }
}
