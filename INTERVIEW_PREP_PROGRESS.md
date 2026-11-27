# Interview Prep Progress

## Retest Queue
Re-ask these later in a different form. Remove an item only after a ✅ answer.
- [ ] **Redo Ch04 Typeahead (RxJS) from scratch**, without looking *(user requested)*: derived `SearchState` stream, `startWith` after `map`, inner `catchError`, idle branch for short terms, `params`
- [ ] **New challenge: typeahead with `rxResource`** *(user requested, separate challenge)*: debounced signal as `params`, `status()`/`isLoading()`/`error()`, comparison with the RxJS version
- [ ] **`new HttpParams()` question** *(user requested)*: immutability (`.set()` returns a new instance), conditional building, `fromObject`/`fromString`, custom encoder, vs the object shorthand
- [ ] Operator order in a pipe: values flow top to bottom (`startWith` before `map` gets transformed)
- [ ] Arrow function returning an object literal needs `({ ... })`
- [ ] TS discriminated-union narrowing: check `status` before reading variant-only fields; literal widening (`of<T>(...)` / annotate callback return)
- [ ] Verbal: why `exhaustMap` for polling vs `switchMap`/`concatMap`/`mergeMap` (asked as Ch05 follow-up)
- [ ] `takeUntilDestroyed`: injection context vs passing `DestroyRef`, when you need it vs `toSignal`/async pipe/resource *(user requested)*
- [ ] Constructor vs `ngOnInit`: why inputs aren't available yet, and that `ngOnInit` runs before first render
- [ ] Calling signals in templates/TS (`name()` vs `name`)
- [ ] NgModules → standalone: compilation scope, `provideX(withY())` vs `forRoot`, what `ApplicationConfig` replaces
- [ ] Migration: the `ng g @angular/core:standalone` schematic, coexistence/interop, the `SharedModule` providers duplicate-instance bug
- [ ] Immutable signal updates: no in-place `.sort()`/`++` on signal/computed values; why mutation "works" until it doesn't
- [ ] Why mutation + new array still re-rendered, and how it breaks with a child `input()` / `computed` (same reference → `Object.is` says unchanged → stale)
- [ ] `@for` `track`: `$index` vs a stable id, and when it matters
- [ ] Injector hierarchy: eager vs lazy module providers, `providedIn: 'root'`, route `providers`, component `providers`
- [ ] `catchError` placement: inner (inside `switchMap`) vs outer stream; why outer `catchError` + `of()` completes the stream
- [ ] `timeout` vs `delay` (and errors from operators terminating a stream)
- [ ] Modeling async UI state as stream-emitted values: `startWith(loading)` + `map(loaded)` + `catchError(of(error))` inside `switchMap` (answer shown 2026-11-24; retest in a different scenario)

## Planned Next (user requested)
1. Ch06 HTTP interceptors challenge (next)

## Weak Spots
- Injector hierarchy: eager vs lazy module providers, root vs route vs component providers (M5)
- Why inputs aren't available in the constructor (the real reason for `ngOnInit`) (M1)
- Calling signals: `name()` in templates/TS, not `name` (M2)
- Deriving async data reactively from inputs instead of a one-shot fetch in `ngOnInit` (M2/M6)
- Naming specific tooling/mechanisms (schematics, `importProvidersFrom`, `takeUntilDestroyed`)
- RxJS error semantics: an error terminates the stream; where to catch to keep it alive (M6)
- TypeScript typing through RxJS pipes (inferred pipe output type, `toSignal` `initialValue` must match, literal widening in `startWith`)
- Habit: check the `ng serve` output when the browser seems to ignore changes (stale build after a compile error)

## Log
| Date | Module | Item | Type | Result | Hints used | Notes |
|---|---|---|---|---|---|---|
| 2026-11-16 | M1 Foundations | Q1 NgModules vs standalone, ApplicationConfig/provide* | Verbal | ⚠️ partial | 0 | Got refactoring + testing pain. Missed compilation scope, lazy-load granularity/tree-shaking, what ApplicationConfig replaces (AppModule imports/forRoot), provide*/with* feature pattern, EnvironmentProviders. Mixed up withComponentInputBinding as a separate provide fn. |
| 2026-11-16 | M1 Foundations | Q1b Migration strategy + SharedModule risk | Verbal | ⚠️ partial | 0 | Good: incremental, coexistence, bottom-up, verify each step. Missed: `ng g @angular/core:standalone` schematic (3 modes), interop mechanics (standalone in NgModule imports & vice versa, importProvidersFrom), never answered the SharedModule risk (grab-bag over-importing; providers in SharedModule → duplicate service instances in lazy modules). |
| 2026-11-16 | M1/M2 | Q2 UserCard code reading + rewrite | Code | ⚠️ partial | 0 | Good: signal input, `name` as signal for zoneless CD, HTTP completes. Missed: real constructor bug (input undefined), signals not invoked (`name`, `this.userId`) in rewrite, no reaction to userId changes, nullable input vs `input.required`, `User` type missing, in-flight request on destroy. Wrong reason for ngOnInit ("stable/rendered"). Generated folder named `user-card.ts/`, spec references nonexistent `UserCardTs`. |
| 2026-11-17 | M2 Signals | Q2b UserCard revise (rxResource) | Code | ✅ strong | 0 | `input.required`, `rxResource` params/stream (auto-cancels stale), loading/error/`hasValue()` narrowing, no subscribe. Nits: unused imports + dead `name` computed, folder still `user-card.ts/`, (Claude wrongly said missing provideHttpClient → NullInjectorError; in v22 HttpClient is providedIn root), `isLoading` hides old value on reload. |
| 2026-11-17 | M2 Signals | Q2c nit fixes + httpResource version | Code | ✅ strong | 0 | Fixed structure, imports, provideHttpClient. httpResource correct. Bug: `{{ httpUserResource.value() }}` renders `[object Object]` (needs `.name`). Leftover unused `computed` import. |
| 2026-11-17 | M2 Signals | Ch03 Product Browser | Code | ✅ solid, 2 bugs | 0 | Strong: `linkedSignal` with `previous` for selection reset, derived categories, `computed` chain, `@empty`, `@let`, `track product.id`, lazy route. Broke the immutability constraint twice: `filteredProducts().sort()` mutates the computed's cached array (reset-to-first works only by accident of template read order), and `existing.quantity++` in `addToCart`. Cart `track $index`. linkedSignal sourced from filtered list, not the displayed sorted list. No Add-to-cart per product row. `filter()` ignores its `products` param. `<li (click)>` not keyboard accessible. Stale path in tsconfig.app.json include. |
| 2026-11-18 | M2 Signals | Q3b Why mutation still updated / where it breaks | Verbal | ❌ didn't know (answer shown) | — | Learned the shallow-copy rule: copy each level along the path (`map` + `{...i}`), `[...arr].sort()`. |
| 2026-11-24 | M6 RxJS | Ch04 Typeahead (attempt 1, RxJS version) | Code | ⚠️ partial | 0 formal (debug diagnoses given: `of[]` typo, `timeout` vs `delay`, error kills stream) | Good: debounce, `distinctUntilChanged`, min length, `switchMap` cancellation, typed `http.get`, `track result.id`, `@empty`. Must fix: outer `catchError` → stream completes after first error (search dead); idle/<2-char state shows "No results found"; query built by string interpolation, not `HttpParams` (no encoding). Polish: state via `tap` side effects into 3 signals (user called it messy), loading flashes for <2 chars, unused imports. Briefly tried `rxResource` without a signal source, then reverted. |
| 2026-11-24 | M6 RxJS | Ch04 Typeahead (attempt 2) | Code | ⚠️ partial (big improvement) | 0 | Fixed: `catchError` moved inside the inner HTTP observable, so the stream survives errors (demonstrated in code; verbal "why" still to answer); a single status union drives `@switch` with an idle default. Still open: a short term sets 'loading' and then 'loaded' with `[]` → "No results found" for 1 char or empty input (user stuck on this); still no `HttpParams`. Polish: status still pushed via `tap`/`catchError` side effects, and the fetch method mutates component state; `distinctUntilChanged` blocks retrying the same term after an error; typos and unused imports. |
| 2026-11-24 | M6 RxJS | Ch04 Typeahead: derive state in the stream (`startWith` inside `switchMap`) | Code | ❌ answer shown | — | User designed the discriminated-union state type themselves but didn't see how one inner observable can emit loading and then the result. Answer: `fetch().pipe(map→loaded, startWith(loading), catchError→of(error))`, short term → `of(idle)`, `toSignal` `initialValue`, `HttpParams` via `params`. Retest in a different form (e.g. autosave "Saving…/Saved" or a polling status). |
| 2026-11-25 | M6 RxJS | Ch04 Typeahead (final) | Code | ✅ working (with answer assistance) | answer shown for `startWith` pattern | Final: derived `SearchState` via `switchMap` → `of(idle)` / `fetch.pipe(map, startWith, catchError)`, `params`, `initialValue`, `@switch` with narrowing. Leftovers: debug `JSON:` line, unused `loadingState` signal and imports, typos. Struggled with syntax/typing (pipe parens, `({})`, operator order) more than design. Discussed `params` vs `HttpParams`, URL encoding, explicit types at boundaries. User wants a full redo later. |
| 2026-11-27 | M6 RxJS | Ch05 Live Status Poller | Code | ✅ meets requirements (heavy coaching on TS) | named `scan` and `startWith` placement when asked; several TS/syntax diagnoses | Strong design: `toObservable(active)` → `switchMap` on/off, `timer(0,5000)` + `exhaustMap` (no overlap, drop policy justified), inner `retry({count, delay: 2**n*500})` before inner `catchError` (option A: silent retry), `startWith(resuming)` on the timer branch, `scan` reducer into `PollState` union carrying the last good data, handled the paused/resuming-before-first-data edges (better than Claude's suggestion). Polish: pause control split between service `active` and component flag (root singleton outlives component); error copy says "Retrying" after retries are exhausted; unused imports and console.logs. Difficulty was oversized (~8/10). User got very frustrated with TS literal widening and parens. |
