import { Component, DestroyRef, inject } from '@angular/core';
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

  private formbuilder = inject(FormBuilder);
  playlistForm = this.formbuilder.group({
    playlistName: ['', [Validators.required]],
    genreID: [null as number | null, [Validators.required]],
    numberOfSongs: [null as number | null, [Validators.required]]
  });

  onSubmit(): void {
    if (this.playlistForm.invalid) return;

    const raw = this.playlistForm.getRawValue();
    //TODO Write to playlist service
    console.log("Wrote Playlist");
    this.playlistForm.reset();
    //TODO Redirect to view playlist page    
    this.router.navigate(['playlists/1']) //TEMPRORARILY JUST PLAYLIST 1
  }


  openDialog() {
    const dialogRef = this.dialog.open(ConfirmCancel, {
      width: '400px',
      disableClose: true,
      data: { name: 'Create Playlist' },
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Dialog result:', result);
    });
  }
}
