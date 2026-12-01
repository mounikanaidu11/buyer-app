import { Component, inject, signal } from '@angular/core';
import { CartService } from '../../../core/services/cart.service';
import { CartItem } from '../../../core/models/cart.model';
import { Observable } from 'rxjs';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ConfirmService } from '../../../core/services/confirm.service';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  imports: [Spinner, EmptyState,RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.scss',
  templateUrl: './cart.html',
})
export class Cart {
  cart = inject(CartService);
  actionError = signal('');
 private confirm = inject(ConfirmService);
 private auth = inject(AuthService);

  increase(item: CartItem) { this.run(this.cart.increase(item)); }
  decrease(item: CartItem) { this.run(this.cart.decrease(item)); }
  async remove(item: CartItem) {
  const ok = await this.confirm.ask({
    title: 'Remove item',
    message: `Remove ${item.name} from your cart?`,
    confirmText: 'Remove'
  });
  if (ok) this.run(this.cart.remove(item));
}

  private run(request: Observable<unknown>): void {
    this.actionError.set('');
    request.subscribe({
      error: () => this.actionError.set('Could not update your cart. Please try again.')
    });
  }
  reload(): void {
  const user = this.auth.currentUser();
  if (user) this.cart.load(user.id);
}
}
