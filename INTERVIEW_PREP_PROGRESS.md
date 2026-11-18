# Interview Prep Progress

## Retest Queue
Re-ask these later in a different form. Remove an item only after a ✅ answer.
- [ ] `takeUntilDestroyed`: injection context vs passing `DestroyRef`, when you need it vs `toSignal`/async pipe/resource *(user requested)*
- [ ] Constructor vs `ngOnInit`: why inputs aren't available yet, and that `ngOnInit` runs before first render
- [ ] Calling signals in templates/TS (`name()` vs `name`)
- [ ] NgModules → standalone: compilation scope, `provideX(withY())` vs `forRoot`, what `ApplicationConfig` replaces
- [ ] Migration: the `ng g @angular/core:standalone` schematic, coexistence/interop, the `SharedModule` providers duplicate-instance bug
- [ ] Immutable signal updates: no in-place `.sort()`/`++` on signal/computed values; why mutation "works" until it doesn't
- [ ] Why mutation + new array still re-rendered, and how it breaks with a child `input()` / `computed` (same reference → `Object.is` says unchanged → stale)
- [ ] `@for` `track`: `$index` vs a stable id, and when it matters
- [ ] Injector hierarchy: eager vs lazy module providers, `providedIn: 'root'`, route `providers`, component `providers`

## Weak Spots
- Injector hierarchy: eager vs lazy module providers, root vs route vs component providers (M5)
- Why inputs aren't available in the constructor (the real reason for `ngOnInit`) (M1)
- Calling signals: `name()` in templates/TS, not `name` (M2)
- Deriving async data reactively from inputs instead of a one-shot fetch in `ngOnInit` (M2/M6)
- Naming specific tooling/mechanisms (schematics, `importProvidersFrom`, `takeUntilDestroyed`)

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
