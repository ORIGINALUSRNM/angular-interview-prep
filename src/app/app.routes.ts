import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'products',
    loadComponent: () =>
      import('./challenges/03-product-browser/product-browser').then((m) => m.ProductBrowser),
  },
];
