import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { PollerService, PollResponse, PollResult } from './poller.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, pairwise, scan } from 'rxjs';
import { PollData } from './poll-data';

type PollState =
  | { status: 'loading' }
  | { status: 'live'; data: PollResponse }
  | { status: 'error'; data: PollResponse | null }
  | { status: 'paused'; data: PollResponse | null }
  | { status: 'resuming'; data: PollResponse | null };

@Component({
  imports: [PollData],
  selector: 'app-poller',
  template: `
    <h2>I am the poller!</h2>
    <div>
      @if (state(); as s) {
        <button (click)="togglePolling()">{{ s.status === 'paused' ? 'Start' : 'Stop' }}</button>
        @if (s.status === 'loading') {
          <p><em>Retrieving initial data...</em></p>
        } @else {
          <app-poll-data [data]="s.data"></app-poll-data>
          @if (s.status === 'error') {
            <p style="color: red"><em>There was a server error. Retrying</em></p>
          } @else if (s.status === 'paused') {
            <p>Polling is Paused</p>
          }
        }
      }
    </div>
  `,
  host: { '(document:visibilitychange)': 'onVisibilityChange()' },
})
export class Poller {
  private readonly document = inject(DOCUMENT);

  private pollerService = inject(PollerService);

  private readonly INITIAL_STATE: PollState = { status: 'loading' };

  protected readonly state = toSignal(
    this.pollerService.poller.pipe(
      scan((acc, curr): PollState => {
        switch (curr.status) {
          case 'live':
            return { ...curr };
          case 'error':
            return { status: 'error', data: acc.status === 'loading' ? null : acc.data };
          case 'paused':
            return { status: 'paused', data: acc.status === 'loading' ? null : acc.data };
          case 'resuming':
            if (acc.status !== 'loading' && acc.data) {
              return { status: 'resuming', data: acc.data };
            } else {
              return { status: 'loading' };
            }
        }
      }, this.INITIAL_STATE),
    ),
    { initialValue: this.INITIAL_STATE },
  );

  private pollingStoppedByUserClick = false;

  protected togglePolling() {
    if (this.state().status === 'paused') {
      this.pollerService.start();
      this.pollingStoppedByUserClick = false;
    } else {
      this.pollerService.stop();
      this.pollingStoppedByUserClick = true;
    }
  }

  protected onVisibilityChange() {
    if (this.document.visibilityState === 'visible' && !this.pollingStoppedByUserClick) {
      this.pollerService.start();
      console.log('polling started!');
    } else {
      this.pollerService.stop();
      console.log('polling stopped!');
    }
  }
}
