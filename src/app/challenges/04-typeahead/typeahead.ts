import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';

interface SearchResult {
  id: number;
  name: string;
}

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; results: SearchResult[] };

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-typeahead-search',
  template: `
    <input [formControl]="search" placeholder="search" />
    @let s = state();
    @switch (s.status) {
      @case ('loading') {
        <p><em>Retrieving results...</em></p>
      }
      @case ('error') {
        <p><em>We encounterd an error. Pelase try again</em></p>
      }
      @case ('loaded') {
        <ul>
          @for (result of s.results; track result.id) {
            <li>{{ result.name }}</li>
          } @empty {
            <li><em>No results found for that search</em></li>
          }
        </ul>
      }
      @default {
        <p>Starting typing above to search</p>
      }
    }
  `,
  styles: [
    `
      li {
        list-style: none;
      }
    `,
  ],
})
export class TypeaheadSearch {
  private http = inject(HttpClient);
  protected readonly search = new FormControl('', { nonNullable: true });

  protected readonly state = toSignal(
    this.search.valueChanges.pipe(
      map((term) => term.trim()),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((term): Observable<SearchState> =>
        term.length < 2
          ? of({ status: 'idle' })
          : this.fetchResults(term).pipe(
              map((res): SearchState => ({ status: 'loaded', results: res })),
              startWith<SearchState>({ status: 'loading' }),
              catchError(() => of<SearchState>({ status: 'error' })),
            ),
      ),
    ),
    { initialValue: { status: 'idle' } as SearchState },
  );

  protected fetchResults(term: string): Observable<SearchResult[]> {
    return this.http.get<{ id: number; name: string }[]>(`/api/search`, { params: { q: term } });
  }
}
