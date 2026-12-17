import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { WordsResponse } from '../models/words-response.model';

@Injectable({
  providedIn: 'root',
})
export class WordsApiService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/words`;

  getRandomWords(count: number = 200): Observable<WordsResponse> {
    return this.http.get<WordsResponse>(this.apiUrl, {
      params: {
        count: count.toString(),
      },
    });
  }
}
