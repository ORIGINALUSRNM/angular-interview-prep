# Challenge 05: Live Status Poller   (★ core | difficulty: H | timebox: 60–90 min)

**Goal:** Show live server metrics that refresh on a schedule, can be paused and resumed, stop when nobody's looking, and recover from failures on their own.

## Requirements
1. Poll `GET /api/metrics` every **5 s**. The first request fires **immediately** on load. Show the latest values and a "Last updated" time.
   - Response: `{ cpu: number; memory: number; requestsPerSec: number; timestamp: string }`
2. **Pause / Resume** button. No requests while paused. Resuming fetches **immediately**, then continues every 5 s.
3. **Auto-pause when the tab is hidden**, and resume when it's visible again. If the user paused **manually**, coming back to the tab must **not** resume.
4. **No overlap:** at most one request in flight at a time. If a tick fires while a request is still pending, don't start a second one. You choose the policy (drop, queue, …) and justify it.
5. **Errors:**
   - A failed request must not stop polling.
   - Retry **silently** with exponential backoff (1 s → 2 s → 4 s …), keeping the last good data visible.
   - Show the error indicator only **once retries are exhausted**. Polling continues on the next tick.
   - The first success returns to the normal 5 s schedule.
   - *(Clarified 2026-11-27: chose "retry before `catchError`". Showing the indicator **while** retrying is a stretch goal.)*
6. **Distinct UI states:** initial loading · live · paused · error (with last good data still visible).

## Acceptance criteria (what gets checked)
- The console shows a request on load, then one about every 5 s.
- Switching to another tab stops the requests. Switching back fetches immediately and resumes.
- Pause → switch tabs → come back: still paused, with no requests.
- A slow (6–8 s) response never causes two requests to be in flight at once.
- After a failure the data stays visible, the retries back off, and normal polling resumes after a success.

## Constraints
- No `setInterval` or `setTimeout`.
- No nested `subscribe`, and no manual `Subscription` bookkeeping.
- Model the UI state as values the stream emits, not `tap` side effects.
- Zoneless and OnPush-safe.

## Stretch
1. A "Next refresh in Ns" countdown.
2. A "Refresh now" button that fetches immediately and restarts the 5 s timer.
3. Show a "Retrying (attempt N)…" indicator **while** retrying (emit the error state, then rethrow so `retry` still sees it).

## Mock backend notes
- Latency is usually 300–1500 ms, but ~15% of requests are slow (6–8 s).
- Failures come in outages of 1–3 consecutive 500s.
- Every call logs `[mock] metrics <ms> (slow) → 500` to the console.

**Where:** `src/app/challenges/05-poller/`, lazy-loaded at `/poller`.
