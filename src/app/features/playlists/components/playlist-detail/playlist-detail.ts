import { Component, computed, inject, Signal } from '@angular/core';
import { PlaylistSongList } from '../playlist-song-list/playlist-song-list';
import { ReplaceConfirmation } from '../../../../shared/components/confirm-replace/replace-confirmation';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-playlist-detail',
  imports: [PlaylistSongList, ReplaceConfirmation],
  templateUrl: './playlist-detail.html',
  styleUrl: './playlist-detail.scss',
})
export class PlaylistDetail {
  private route = inject(ActivatedRoute);
  private paramMap = toSignal(this.route.paramMap);

  readonly playlistID = computed(() => {
    const id = Number(this.paramMap()?.get('id'));
    return Number.isNaN(id) ? 0 : id;
  });
  
}
