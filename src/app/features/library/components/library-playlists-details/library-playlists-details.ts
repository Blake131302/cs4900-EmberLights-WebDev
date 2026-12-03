import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Playlist } from '../../../../models/Playlist';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-library-playlists-details',
  styleUrl: './library-playlists-details.scss',
  templateUrl: './library-playlists-details.html',
})
export class LibraryPlaylistsDetails {

  playlist = input.required<Playlist>();
}
