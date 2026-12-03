import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { Statistics } from '../../../../shared/interfaces/statistics.interface';
import { RouterLink } from '@angular/router';
import { AlbumsService } from '../../../../services/albums.service';
import { FormsModule } from '@angular/forms';
import { AlbumCard } from './album-card/album-card.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Album } from '../../../../shared/interfaces/album.interface';
import { catchError, of } from 'rxjs';
import { StatsService } from '../../../../services/stats.service';

@Component({
  imports: [RouterLink, FormsModule, AlbumCard],
  selector: 'app-home-page',
  standalone: true,
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
})
export class HomePage implements OnInit {
  

  albumName = '';
  artistName = '';
  createdAlbum = '';

  ngOnInit(): void {
    this.fetchAlbums();
    this.fetchStats();
  }

  private readonly destroyRef = inject(DestroyRef);

  albums = signal<Album[]>([]);
  stats = signal<Statistics | null>(null);

  private albumService = inject(AlbumsService);
  private statsService = inject(StatsService);

  fetchAlbums(): void {
    this.albumService.getRecentAlbums().pipe(
      catchError(err => {
        console.error("Failed to fetch albums: ", err);
        return of<Album[]>([]);
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(fetchedAlbums => {
      this.albums.set(fetchedAlbums);
    })
  }

  fetchStats(): void {
    this.statsService.getStats().pipe(
      catchError(err => {
        console.error("Failed to fetch statistics: ", err);
        return of <Statistics>();
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(fetchedStats => {
      this.stats.set(fetchedStats);
    })
  }
}
