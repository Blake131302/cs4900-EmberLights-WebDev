
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Song, SongRequestDto } from '../models/song';
import { PlaylistDto } from '../models/playlistDto';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PlaylistSong {
  private readonly http = inject(HttpClient);
  private readonly baseURL = environment.apiURL;

  getSongs(playlistID: number): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.baseURL}/song/playlist/${playlistID}`);
  }

  createSong(song: SongRequestDto): Observable<Song> {
    return this.http.post<Song>(
      `${this.baseURL}/song`,
      song
    );
  }

  updateSong(id: number, song: SongRequestDto): Observable<Song> {
    return this.http.put<Song>(
      `${this.baseURL}/song/${id}`,
      { ...song, songID: id }
    );
  }

  rerandomizeSong(playlistID: number, songID: number): Observable<PlaylistDto> {
    return this.http.put<PlaylistDto>(
      `${this.baseURL}/playlist/${playlistID}/songs/${songID}/rerandomize`,
      null
    );
  }
}
