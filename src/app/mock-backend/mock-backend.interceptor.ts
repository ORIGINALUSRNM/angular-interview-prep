import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { delay, mergeMap, Observable, of, throwError, timer } from 'rxjs';

// Fake GET /api/search?q=<term> → { id, name }[]
// Random latency (200–1500 ms) so responses can come back out of order, plus a ~10% failure rate.
const ITEMS = [
  'Angular',
  'Angular CDK',
  'Angular Material',
  'AngularJS',
  'Analog',
  'Ant Design',
  'Apollo',
  'Astro',
  'Babel',
  'Bootstrap',
  'Cypress',
  'D3',
  'Deno',
  'Electron',
  'Ember',
  'esbuild',
  'Express',
  'GraphQL',
  'Ionic',
  'Jasmine',
  'Jest',
  'jQuery',
  'Karma',
  'Lit',
  'Lodash',
  'Next.js',
  'NestJS',
  'NgRx',
  'NgRx SignalStore',
  'Node.js',
  'Nuxt',
  'Nx',
  'Playwright',
  'Preact',
  'Qwik',
  'React',
  'Redux',
  'RxJS',
  'Solid',
  'Storybook',
  'Svelte',
  'Tailwind CSS',
  'TypeScript',
  'Vite',
  'Vitest',
  'Vue',
  'Webpack',
  'Zod',
].map((name, i) => ({ id: i + 1, name }));

// Fake GET /api/metrics → { cpu: number; memory: number; requestsPerSec: number; timestamp: string }
//   cpu/memory are percentages (0–100), timestamp is an ISO string from the "server".
// Latency is usually 300–1500 ms, but ~15% of requests are slow (6–8 s, longer than a 5 s poll interval).
// Failures come in short outages: ~15% chance to start an outage that fails the next 1–3 requests,
// so you can watch the backoff grow (1s, 2s, 4s…) and then recover.
let outageRemaining = 0;

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') return next(req);
  if (req.url.startsWith('/api/search')) return search(req);
  if (req.url.startsWith('/api/metrics')) return metrics(req);
  return next(req);
};

function search(req: HttpRequest<unknown>) {
  // Works whether q is in the URL string or passed via HttpParams.
  const q = (new URL(req.urlWithParams, location.origin).searchParams.get('q') ?? '')
    .trim()
    .toLowerCase();
  const latency = Math.round(200 + Math.random() * 1300);
  const fail = Math.random() < 0.1;
  console.debug(`[mock] q="${q}" ${latency}ms${fail ? ' → 500' : ''}`);

  const body = ITEMS.filter((item) => item.name.toLowerCase().includes(q));
  return respond(req, body, latency, fail);
}

function metrics(req: HttpRequest<unknown>) {
  const slow = Math.random() < 0.15;
  const latency = Math.round(slow ? 6000 + Math.random() * 2000 : 300 + Math.random() * 1200);

  if (outageRemaining === 0 && Math.random() < 0.15)
    outageRemaining = 1 + Math.floor(Math.random() * 3);
  const fail = outageRemaining > 0;
  if (fail) outageRemaining--;

  // console.debug(`[mock] metrics ${latency}ms${slow ? ' (slow)' : ''}${fail ? ' → 500' : ''}`);

  const body = {
    cpu: Math.round(Math.random() * 100),
    memory: Math.round(40 + Math.random() * 50),
    requestsPerSec: Math.round(50 + Math.random() * 450),
    timestamp: new Date().toISOString(),
  };
  return respond(req, body, latency, fail);
}

function respond<T>(
  req: HttpRequest<unknown>,
  body: T,
  latency: number,
  fail: boolean,
): Observable<HttpResponse<T>> {
  if (fail) {
    return timer(latency).pipe(
      mergeMap(() =>
        throwError(
          () => new HttpErrorResponse({ status: 500, statusText: 'Mock failure', url: req.url }),
        ),
      ),
    );
  }
  return of(new HttpResponse({ status: 200, body })).pipe(delay(latency));
}
