import { inject, Injectable } from '@angular/core';
import { Statistics } from '../shared/interfaces/statistics.interface';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StatsService {

    private readonly http = inject(HttpClient);

    // GET statistics. Visible in dashboard and `more-stats` screen 
    getStats(): Observable<Statistics> {
        return this.http.get<Statistics>(`${environment.apiURL}/statistics`);
    }
}
