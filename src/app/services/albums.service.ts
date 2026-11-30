import { inject, Injectable, signal } from '@angular/core';
import { Album } from '../shared/interfaces/album.interface';
import { HttpClient } from '@angular/common/http';
import { ApiService } from './api.service';
import { empty, Observable, of } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { FormGroup } from '@angular/forms';

@Injectable({ providedIn: 'root' })
export class AlbumsService {

  private readonly http = inject(HttpClient);

  /**
   * Adds new album record to database
   * Body consists of `albumName` and `artistName`
   * @param body 
   * @returns 
   */
  addAlbum(body: FormGroup): Observable<Album[]> {
    return this.http.post<Album[]>(`${environment.apiURL}/album`, body);
  }

  /**
   * Retrieves all albums from database
   * @returns all albums from database
   */
  getAlbums(): Observable<Album[]> {
    return this.http.get<Album[]>(`${environment.apiURL}/album`);
  }

  /**
   * Retrieves all albums that were released within the last 2 weeks
   * @returns
   */
  getRecentAlbums(): Observable<Album[]> {
    return this.http.get<Album[]>(`${environment.apiURL}/album/recent`);
  }
  /**
   * Updates albums albumID and artistName based on ID given
   * @param body 
   * @returns 
   */
  updateAlbum(albumID: number, body: FormGroup): Observable<Album[]> {
    return this.http.put<Album[]>(`${environment.apiURL}/album/${albumID}`, body);
  }
}
