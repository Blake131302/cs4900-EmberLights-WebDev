import { inject, Injectable, signal } from '@angular/core';
import { Playlist } from '../models/Playlist';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenreService } from './genre-service';
import { Genre } from '../models/Genre';
import { PlaylistDto, PlaylistRequestDto } from '../models/playlistDto';

@Injectable({
    providedIn: 'root',
})
export class PlaylistService {
    
    private readonly http = inject(HttpClient);
    private readonly baseUrl = environment.apiURL;

    genreService = inject(GenreService);

    private readonly _addedPlaylists = signal<Playlist[]>([]);
    readonly addedPlaylists = this._addedPlaylists.asReadonly();
    private nextLocalId = -1;

    getPlaylists(): Observable<Playlist[]>{
        return this.http.get<Playlist[]>(`${this.baseUrl}/playlist`)
    }

    addPlaylist(playlist: PlaylistRequestDto): Observable<PlaylistDto> {
        return this.http.post<PlaylistDto>(`${this.baseUrl}/playlist`, playlist)
    }

    updatePlaylist(id: number, playlist: PlaylistRequestDto): Observable<PlaylistDto> {
        const updatedPlaylist: PlaylistRequestDto = {...playlist, playlistID: id}
        return this.http.put<PlaylistDto>(`${this.baseUrl}/playlist/${id}`, updatedPlaylist);
    }
}
