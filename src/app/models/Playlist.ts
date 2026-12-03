import { Genre } from "./Genre";
import { Song } from "./song";

export interface Playlist {
    playlistID: number;
    playlistName: string;
    genres: Genre; //replace with Genre type when we have a genre model
    creationTime: string; //e.g. 00:03:45
    numberSongs: number;
}

export interface GenreDto {
    genreID: number;
    genreName?: string;
}

export interface PlaylistRequestDto {
    playlistID?: number;
    playlistName?: string;
    genreID?: number;
    creationTime?: string;
    numberSongs?: number;
}

export interface PlaylistDto {
    playlistID: number;
    playlistName: string;
    genres: GenreDto
    songs: Song[];
    creationTime: string | number;
    numberSongs: number;
}