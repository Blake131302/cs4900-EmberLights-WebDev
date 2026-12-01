import { Component, effect, inject, input, output, DestroyRef } from '@angular/core';
import { PlaylistDto, PlaylistRequestDto } from '../../../../models/playlistDto';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmCancel } from '../../../../shared/components/confirm-cancel/confirm-cancel';
import { GenreService } from '../../../../services/genre-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { Genre } from '../../../../models/Genre';
import { FormBuilder, ReactiveFormsModule, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { PlaylistService } from '../../../../services/playlist-list-service';
import { LibraryPlaylistsDetails } from '../../../library/components/library-playlists-details/library-playlists-details';
import { Router } from '@angular/router';

@Component({
  imports: [MatDialogModule, ɵInternalFormsSharedModule, ReactiveFormsModule, LibraryPlaylistsDetails],
  selector: 'app-create-page',
  styleUrl: './create-page.scss',
  templateUrl: './create-page.html',
})
export class CreatePage {
  private playlistService = inject(PlaylistService);
  private formbuilder = inject(FormBuilder);
  private dialog = inject(MatDialog);
  private genreService = inject(GenreService);
  private playlistService = inject(PlaylistService);

  private router = inject(Router)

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
      this.createPlaylist(playlistData)
    }
    
    /*
     const raw = this.playlistForm.getRawValue();
    //TODO Write to playlist service
    console.log("Wrote Playlist");
    this.playlistForm.reset();
    //TODO Redirect to view playlist page    
    this.router.navigate(['playlists/1']) //TEMPRORARILY JUST PLAYLIST 1
    }
    */
  }

  updatePlaylist(id: number, playlistData: PlaylistRequestDto) {
    this.playlistService.updatePlaylist(id, playlistData).subscribe({
      next: (updatedPlaylist) => {
        this.playlistUpdated.emit(updatedPlaylist);
        this.playlistForm.reset();
      },
      error: (err) => console.error("Failed to update song", err)
    });
  }
  

  createPlaylist(playlistData: PlaylistRequestDto) {
    this.playlistService.addPlaylist(playlistData).subscribe({
      next: (createdPlaylist) => {
        this.playlistCreated.emit(createdPlaylist);
        this.playlistForm.reset();
      },
      error: (err) => console.error("Failed to create playlist", err)
    });
  }

  onCancel() {
    this.playlistForm.reset();
    this.cancelEdit.emit();
  }
}
