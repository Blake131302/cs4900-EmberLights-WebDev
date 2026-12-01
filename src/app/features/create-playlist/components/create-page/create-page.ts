import { Component, effect, inject, input, output } from '@angular/core';
import { PlaylistService } from '../../../../services/playlist-list-service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlaylistDto, PlaylistRequestDto } from '../../../../models/playlistDto';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-page',
  styleUrl: './create-page.scss',
  templateUrl: './create-page.html',
})
export class CreatePage {
  private playlistService = inject(PlaylistService);
  private formbuilder = inject(FormBuilder);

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
    this.createPlaylist(playlistData)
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
