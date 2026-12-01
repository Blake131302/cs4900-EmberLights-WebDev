  import { Component, computed, inject, signal } from '@angular/core';
  import { PlaylistService } from '../../../../services/playlist-list-service';
  import { Playlist } from '../../../../models/Playlist';
  import { LibraryPlaylistsDetails } from '../library-playlists-details/library-playlists-details';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

  @Component({
    imports: [LibraryPlaylistsDetails],
    selector: 'library-playlist-list',
    styleUrl: 'library-playlist-list.scss',
    templateUrl: 'library-playlist-list.html',
    standalone: true, 
  })
  export class LibraryPlaylistList {

    playlistService = inject(PlaylistService)

    private readonly fetchedPlaylists = toSignal(
    this.playlistService.getPlaylists().pipe(
      catchError(err => {
        console.error('Failed to fetch playlists:', err);
        return of<Playlist[]>([]);
      })
    ),
    { initialValue: [] }
  );

  readonly playlists = computed(() => [
    ...this.fetchedPlaylists(),
    ...this.playlistService.addedPlaylists(),
  ]);

  }