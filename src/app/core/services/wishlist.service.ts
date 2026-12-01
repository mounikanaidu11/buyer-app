import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Product } from '../models/product.model';
import { WishlistItem } from '../models/wishlist.model';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private api = `${environment.apiUrl}/wishlist`;

  private _items = signal<WishlistItem[]>([]);
  items = this._items.asReadonly();
  loading = signal(false);
  ids = computed(() => new Set(this._items().map(i => i.productId)));

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      untracked(() => (user ? this.load(user.id) : this._items.set([])));
    });
  }

  load(userId: number): void {
    this.loading.set(true);
    this.http.get<WishlistItem[]>(this.api, { params: { userId } }).subscribe({
      next: list => { this._items.set(list); this.loading.set(false); },
      error: () => { this.loading.set(false); this.toast.show('Could not load your wishlist.'); }
    });
  }

  isFavourite(productId: number): boolean {
    return this.ids().has(productId);
  }

  toggle(product: Product): void {
    const existing = this._items().find(i => i.productId === product.id);
    if (existing) {
      this.http.delete(`${this.api}/${existing.id}`).subscribe({
        next: () => this._items.update(l => l.filter(i => i.id !== existing.id)),
        error: () => this.toast.show('Could not update your wishlist.')
      });
    } else {
      const body = {
        userId: this.auth.currentUser()!.id,
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image
      };
      this.http.post<WishlistItem>(this.api, body).subscribe({
        next: created => this._items.update(l => [...l, created]),
        error: () => this.toast.show('Could not update your wishlist.')
      });
    }
  }
}