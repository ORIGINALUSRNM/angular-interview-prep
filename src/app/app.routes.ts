import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'products',
    loadComponent: () =>
      import('./challenges/03-product-browser/product-browser').then((m) => m.ProductBrowser),
  },
  {
    path: 'typeahead',
    loadComponent: () =>
      import('./challenges/04-typeahead/typeahead').then((m) => m.TypeaheadSearch),
  },
  {
    path: 'poller',
    loadComponent: () => import('./challenges/05-poller/poller').then((m) => m.Poller),
  },
];
