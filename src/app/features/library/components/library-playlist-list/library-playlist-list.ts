import { Component, computed, inject, signal } from '@angular/core';
import { PlaylistService } from '../../../../services/playlist-list-service';
import { Playlist } from '../../../../models/Playlist';
import { LibraryPlaylistsDetails } from '../library-playlists-details/library-playlists-details';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [LibraryPlaylistsDetails, ReactiveFormsModule],
  selector: 'library-playlist-list',
  styleUrl: 'library-playlist-list.scss',
  templateUrl: 'library-playlist-list.html',
  standalone: true, 
})
export class LibraryPlaylistList {

  playlistService = inject(PlaylistService)

  readonly currentPage = signal<number>(1);
  readonly pageSize = signal<number>(10);
  readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly searchQuery = toSignal(
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ),
    { initialValue: '' }
  );

  private readonly fetchedPlaylists = toSignal(
    this.playlistService.getPlaylists().pipe(
      catchError(err => {
        console.error('Failed to fetch playlists:', err);
        return of<Playlist[]>([]);
      })
    ),
    { initialValue: [] }
  );

  readonly playlists = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const allPlaylists = [
      ...this.fetchedPlaylists(),
      ...this.playlistService.addedPlaylists(),
    ];

    if (!query) {
      return allPlaylists;
    }

    return allPlaylists.filter((playlist) =>
      playlist.playlistName.toLowerCase().includes(query)
    );
  });

  readonly totalCount = computed(() => this.playlists().length);
  readonly totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()) || 1);

  readonly paginatedPlaylists = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    const end = start + this.pageSize();
    return this.playlists().slice(start, end);
  });


  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getPaginationPages(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const windowSize = 5;

    let start = Math.max(1, current - Math.floor(windowSize / 2));
    let end = Math.min(total, start + windowSize - 1);

    if (end - start + 1 < windowSize) {
      start = Math.max(1, end - windowSize + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }
}