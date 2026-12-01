import { Routes } from '@angular/router';

export const ORDER_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./my-orders/my-orders').then(m => m.MyOrders) },
  { path: 'success/:id', loadComponent: () => import('./order-success/order-success').then(m => m.OrderSuccess) }
];