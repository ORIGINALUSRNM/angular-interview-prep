import { inject, Service, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  catchError,
  exhaustMap,
  interval,
  map,
  tap,
  timer,
  of,
  Observable,
  switchMap,
  EMPTY,
  startWith,
} from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';

export interface PollResponse {
  cpu: number;
  memory: number;
  requestsPerSec: number;
  timestamp: string;
}

export type PollResult =
  | { status: 'live'; data: PollResponse }
  | { status: 'error'; error: HttpErrorResponse }
  | { status: 'paused' }
  | { status: 'resuming' };

@Service()
export class PollerService {
  private http = inject(HttpClient);

  private active = signal(true);

  public start() {
    this.active.set(true);
  }
  public stop() {
    console.log('stop ran');
    this.active.set(false);
  }

  readonly poller: Observable<PollResult> = toObservable(this.active).pipe(
    switchMap((on) =>
      on
        ? timer(0, 5000).pipe(
            exhaustMap(() =>
              this.http.get<PollResponse>(`/api/metrics`).pipe(
                tap((res) => console.log('poll response: ', res)),
                map((res): PollResult => ({ status: 'live', data: res })),
                catchError((error: HttpErrorResponse) =>
                  of<PollResult>({ status: 'error', error }),
                ),
              ),
            ),
            startWith<PollResult>({ status: 'resuming' }),
          )
        : of<PollResult>({ status: 'paused' }),
    ),
  );
}
