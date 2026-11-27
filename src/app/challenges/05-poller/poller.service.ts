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
  retry,
  delay,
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
  private readonly DEFAULT_INTERVAL = 5000;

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
        ? timer(0, this.DEFAULT_INTERVAL).pipe(
            exhaustMap(() =>
              this.http.get<PollResponse>(`/api/metrics`).pipe(
                retry({
                  count: 5,
                  delay: (error, retryCount) => {
                    console.log('retrying in.. ', 2 ** retryCount * 500);
                    return timer(2 ** retryCount * 500);
                  },
                }),
                map((res): PollResult => ({ status: 'live', data: res })),
                catchError((error: HttpErrorResponse) => {
                  return of<PollResult>({ status: 'error', error });
                }),
              ),
            ),
            startWith<PollResult>({ status: 'resuming' }),
          )
        : of<PollResult>({ status: 'paused' }),
    ),
  );
}
