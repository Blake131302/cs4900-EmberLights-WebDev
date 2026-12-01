import { effect, input, output } from '@angular/core';
import { PlaylistDto, PlaylistRequestDto } from '../../../../models/playlistDto';
import { Component, DestroyRef, HostListener, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { GenreService } from '../../../../services/genre-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, Observable, of } from 'rxjs';
import { Genre } from '../../../../models/Genre';
import { FormBuilder, ReactiveFormsModule, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { PlaylistService } from '../../../../services/playlist-list-service';
import { Router } from '@angular/router';
import { LibraryPlaylistsDetails } from '../../../library/components/library-playlists-details/library-playlists-details';
import { readonly } from '@angular/forms/signals';
import { HasUnsavedChanges } from '../../../../shared/interfaces/unsaved-changes.guard';
import { ConfirmCancel } from '../../../../shared/components/confirm-cancel/confirm-cancel';

@Component({
  imports: [MatDialogModule, ɵInternalFormsSharedModule, ReactiveFormsModule],
  selector: 'app-create-page',
  styleUrl: './create-page.scss',
  templateUrl: './create-page.html',
})
export class CreatePage implements HasUnsavedChanges {
  private playlistService = inject(PlaylistService);
  private formbuilder = inject(FormBuilder);
  private dialog = inject(MatDialog);
  private genreService = inject(GenreService);

  private router = inject(Router)
  private destroyRef = inject(DestroyRef);

  readonly genres = toSignal(
    this.genreService.getGenres().pipe(
      catchError(err => {
        console.error("Failed to load genres:", err);
        return of<Genre[]>([])
      })
    ),
    {initialValue: [] }
  );


  changingPlaylist = input<PlaylistDto>();
  
  playlistCreated = output<PlaylistDto>();
  playlistUpdated = output<PlaylistDto>();
  cancelEdit = output<void>();

  playlistForm = this.formbuilder.group({
    playlistName: ['', [Validators.required]],
    genreID: [null as number | null, [Validators.required]],
    numberSongs: [null as number | null, [Validators.required]]
  })

  constructor() {
    effect(() => {
      const playlist = this.changingPlaylist();
      if(playlist) {
        this.playlistForm.patchValue({
          playlistName: playlist.playlistName ?? '',
          genreID: playlist.genres?.genreID ?? null,
          numberSongs: playlist.numberSongs ?? null
        });
      }
    });
  }

  onSubmit(): void {
    if (this.playlistForm.invalid) return;

    const raw = this.playlistForm.getRawValue();
    const updatingId = this.changingPlaylist()?.playlistID;

    const playlistData: PlaylistRequestDto = {
      playlistID: updatingId,
      playlistName: raw.playlistName ?? undefined,
      genreID: raw.genreID !== null ? Number(raw.genreID) : undefined,
      numberSongs: raw.numberSongs !== null ? Number(raw.numberSongs) : undefined
    };

    if (updatingId !== undefined) {
      this.updatePlaylist(updatingId, playlistData)
    } else {
      const createdPlaylist = this.createPlaylist(playlistData);
    }
  }

  updatePlaylist(id: number, playlistData: PlaylistRequestDto) {
    return this.playlistService.updatePlaylist(id, playlistData).subscribe({
      next: (updatedPlaylist) => {
        this.playlistUpdated.emit(updatedPlaylist);
        this.playlistForm.reset();
        this.router.navigate(['/playlists', updatedPlaylist.playlistID]);
      },
      error: (err) => console.error("Failed to update song", err)
    });
  }

  canDeactivate(): boolean | Observable<boolean> {
    if (this.playlistForm.dirty) {
      return this.openDialog();
    }
    return true;
  }

  openDialog(): Observable<boolean> {
    const dialogRef = this.dialog.open(ConfirmCancel, {
      width: '400px',
      disableClose: true,
      data: { name: 'Create Playlist' },
    });

    return dialogRef.afterClosed();
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    event.preventDefault();
  }
  

  createPlaylist(playlistData: PlaylistRequestDto) {
    return this.playlistService.addPlaylist(playlistData).subscribe({
      next: (createdPlaylist) => {
        this.playlistCreated.emit(createdPlaylist);
        this.playlistForm.reset();
        this.router.navigate(['/playlists', createdPlaylist.playlistID]);
      },
      error: (err) => console.error("Failed to create playlist", err)
    });
  }

  onCancel() {
    this.playlistForm.reset();
    this.cancelEdit.emit();
  }
}
