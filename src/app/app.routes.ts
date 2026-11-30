import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
    {
    path: 'products',
    loadComponent: () => import('./features/products/product-list/product-list').then(m => m.ProductList)
  },
  {
  path: 'products/:id',
  loadComponent: () => import('./features/products/product-details/product-details').then(m => m.ProductDetails)
    },
    {
  path: 'cart',
   canActivate: [authGuard],
  loadComponent: () => import('./features/cart/cart/cart').then(m => m.Cart)
    },
    {
  path: 'checkout',
  loadComponent: () => import('./features/orders/checkout/checkout').then(m => m.Checkout)
},
{
  path: 'orders/success/:id',
  loadComponent: () => import('./features/orders/order-success/order-success').then(m => m.OrderSuccess)
},
{
  path: 'orders',
  loadComponent: () => import('./features/orders/my-orders/my-orders').then(m => m.MyOrders)
},
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  }
];
