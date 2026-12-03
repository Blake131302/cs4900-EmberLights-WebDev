import { Component, computed, inject, Signal } from '@angular/core';
import { PlaylistSongList } from '../playlist-song-list/playlist-song-list';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { PlaylistService } from '../../../../services/playlist-list-service';

@Component({
  selector: 'app-playlist-detail',
  imports: [PlaylistSongList],
  templateUrl: './playlist-detail.html',
  styleUrl: './playlist-detail.scss',
})
export class PlaylistDetail {
  private route = inject(ActivatedRoute);
  private paramMap = toSignal(this.route.paramMap);
  private playlistService = inject(PlaylistService);

  readonly playlistID = computed(() => {
    const id = Number(this.paramMap()?.get('id'));
    return Number.isNaN(id) ? 0 : id;
  });

  readonly playlist = toSignal(this.playlistService.getPlaylistById(this.playlistID()));
}
