import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
{ path: '',
  redirectTo: 'products', 
  pathMatch: 'full' 
},
{
  path: 'products',
  loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCT_ROUTES)
},
{
  path: 'products/:id',
  loadComponent: () => import('./features/products/product-details/product-details').then(m => m.ProductDetails)
},
{
  path: 'cart',
  canActivate: [authGuard],
  loadChildren: () => import('./features/cart/cart.routes').then(m => m.CART_ROUTES)
},
{
  path: 'checkout',
  canActivate: [authGuard],
  loadComponent: () => import('./features/orders/checkout/checkout').then(m => m.Checkout)
},
{
  path: 'orders/success/:id',
  loadComponent: () => import('./features/orders/order-success/order-success').then(m => m.OrderSuccess)
},
{
  path: 'orders',
  canActivate: [authGuard],
  loadChildren: () => import('./features/orders/orders.routes').then(m => m.ORDER_ROUTES)
},
{ 
  path: 'wishlist', 
  canActivate: [authGuard], 
  loadChildren: () => import('./features/wishlist/wishlist.routes').then(m => m.WISHLIST_ROUTES) 
},
{
  path: 'auth',
  canActivate: [guestGuard],
  loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
}
];
