import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Address, NewOrder, Order } from '../models/order.model';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private cart = inject(CartService);
  private api = `${environment.apiUrl}/orders`;

  placeOrder(address: Address): Observable<Order> {
    const items = this.cart.items();
    const body: NewOrder = {
      userId: this.auth.currentUser()!.id,
      items: items.map(i => ({
        productId: i.productId,
        name: i.name,
        price: i.price,
        image: i.image,
        quantity: i.quantity
      })),
      total: this.cart.total(),
      address,
      createdAt: new Date().toISOString()
    };

    return this.http.post<Order>(this.api, body).pipe(
      switchMap(order =>
        (items.length
          ? forkJoin(items.map(i => this.http.delete(`${environment.apiUrl}/cart/${i.id}`)))
          : of([])
        ).pipe(
          tap(() => this.cart.clearLocal()),
          switchMap(() => of(order))
        )
      )
    );
  }

  getMyOrders(): Observable<Order[]> {
    const userId = this.auth.currentUser()!.id;
    return this.http.get<Order[]>(this.api, {
      params: { userId, _sort: 'createdAt', _order: 'desc' }
    });
  }
  cancelOrder(id: number): Observable<Order> {
  return this.http.patch<Order>(`${this.api}/${id}`, { status: 'cancelled' });
}
}