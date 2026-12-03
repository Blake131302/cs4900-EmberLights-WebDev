import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, catchError, combineLatest, EMPTY, finalize, of, switchMap } from 'rxjs';
import { Song } from '../../../../models/song';
import { PlaylistSong } from '../../../../services/playlist-song';
import { SongDetailCard } from '../song-detail-card/song-detail-card';
import { ReplaceConfirmation } from '../../../../shared/components/confirm-replace/replace-confirmation';

@Component({
  imports: [SongDetailCard],
  selector: 'app-playlist-song-list',
  styleUrl: './playlist-song-list.scss',
  templateUrl: './playlist-song-list.html',
})
export class PlaylistSongList {
  private readonly playlistSongService = inject(PlaylistSong);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  readonly loadError = signal(false);
  readonly replaceError = signal(false);
  readonly isReplacing = signal(false);
  readonly isLoading = signal(false);

  playlistID = input.required<number>();

  private readonly refresh$ =
    new BehaviorSubject<void>(undefined);

  readonly displayedSongs = signal<Song[]>([]); //Writable signal so we don't have to reload all songs on replace

   constructor() { //Get playlist songs on init
    combineLatest([toObservable(this.playlistID), this.refresh$]) //combine latest takes in the latest emissions from these observables and emits them as an array [id, refresh emission]. We use this to trigger a refresh when the playlistID changes or when the refresh$ subject emits.
      .pipe(
        switchMap(([id]) => {
          this.loadError.set(false);
          this.isLoading.set(true);

          return this.playlistSongService.getSongs(id).pipe(
            catchError(() => {
              this.loadError.set(true);
              return of<Song[]>([]);
            }),
            finalize(() => this.isLoading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      ).subscribe(songs => this.displayedSongs.set(songs));
  }

  refreshSongs(): void {
    this.loadError.set(false);
    this.refresh$.next();
  }

  replaceSong(song: Song): void {
    if (this.isReplacing() || this.isLoading()) {
      return;
    }

    const playlistID = this.playlistID();

    this.replaceError.set(false);
    this.isReplacing.set(true);

    const dialogRef = this.dialog.open(ReplaceConfirmation, {
      data: { name: song.songName }
    });

    dialogRef.afterClosed().pipe(
      switchMap(confirmed => {
        if (confirmed !== true || this.playlistID() !== playlistID) {
          return EMPTY;
        }

        return this.playlistSongService.rerandomizeSong(
          playlistID,
          song.songID
        );
      }),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isReplacing.set(false))
    ).subscribe({
      next: (playlistDto) => {
        this.displayedSongs.update(currentSongs => {
          const currentIds = new Set(currentSongs.map(s => s.songID));
          const replacementSong = playlistDto.songs.find(
            s => !currentIds.has(s.songID)
          );

          if (!replacementSong) {
            return currentSongs;
          }

          return currentSongs.map(s =>
            s.songID === song.songID ? replacementSong : s
          );
        });
      },
      error: () => this.replaceError.set(true)
    });
  }
}
