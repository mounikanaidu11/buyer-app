import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private api = `${environment.apiUrl}/cart`;
  private _items = signal<CartItem[]>([]);
  
  items = this._items.asReadonly();
  loading = signal(false);
  error = signal('');
  count = computed(() => this._items().reduce((sum, i) => sum + i.quantity, 0));
  total = computed(() => this._items().reduce((sum, i) => sum + i.price * i.quantity, 0));

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      untracked(() => (user ? this.load(user.id) : this._items.set([])));
    });
  }

  load(userId: number): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<CartItem[]>(this.api, { params: { userId } }).subscribe({
      next: list => { this._items.set(list); this.loading.set(false); },
      error: () => { this.error.set('Could not load your cart.'); this.loading.set(false); }
    });
  }

  add(product: Product, qty: number): Observable<unknown> {
    const existing = this._items().find(i => i.productId === product.id);
    if (existing) return this.setQuantity(existing, existing.quantity + qty);

    const body = {
      userId: this.auth.currentUser()!.id,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty
    };
    return this.http.post<CartItem>(this.api, body)
      .pipe(tap(created => this._items.update(list => [...list, created])));
  }

  increase(item: CartItem): Observable<unknown> {
    return this.setQuantity(item, item.quantity + 1);
  }

  decrease(item: CartItem): Observable<unknown> {
    return item.quantity <= 1 ? this.remove(item) : this.setQuantity(item, item.quantity - 1);
  }

  remove(item: CartItem): Observable<unknown> {
    return this.http.delete(`${this.api}/${item.id}`)
      .pipe(tap(() => this._items.update(list => list.filter(i => i.id !== item.id))));
  }

  clearLocal(): void {
    this._items.set([]);
  }

  private setQuantity(item: CartItem, quantity: number): Observable<unknown> {
    return this.http.patch<CartItem>(`${this.api}/${item.id}`, { quantity })
      .pipe(tap(updated =>
        this._items.update(list => list.map(i => (i.id === item.id ? updated : i)))));
  }
}