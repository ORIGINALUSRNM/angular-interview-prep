import { Component, input } from '@angular/core';
import { PollResponse } from './poller.service';

@Component({
  selector: 'app-poll-data',
  template: `
    <div>
      @if (data(); as d) {
        <p>CPU: {{ d.cpu }}</p>
        <p>Memory: {{ d.memory }}</p>
        <p>Requests Per Second: {{ d.requestsPerSec }}</p>
        <p>Last Updated: {{ d.timestamp }}</p>
      }
    </div>
  `,
})
export class PollData {
  readonly data = input<PollResponse | null>(null);
}
