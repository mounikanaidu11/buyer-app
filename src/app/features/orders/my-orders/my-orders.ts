import { Component, inject, signal } from '@angular/core';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { DatePipe } from '@angular/common';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [Spinner, EmptyState,DatePipe,RouterLink],
  selector: 'app-my-orders',
  styleUrl: './my-orders.scss',
  templateUrl: './my-orders.html',
})
export class MyOrders {
   private api = inject(OrderService);
   private confirm = inject(ConfirmService);
   private toast = inject(ToastService);
   cancellingId = signal<number | null>(null);

  orders = signal<Order[]>([]);
  loading = signal(true);
  error = signal('');

  constructor() {
    this.load();
  }
  async cancel(order: Order) {
  const ok = await this.confirm.ask({
    title: 'Cancel order',
    message: `Cancel order #${order.id}? This cannot be undone.`,
    confirmText: 'Cancel order'
  });
  if (!ok) return;
   this.cancellingId.set(order.id);
  this.api.cancelOrder(order.id).subscribe({
    next: updated => {
      this.orders.update(list => list.map(o => (o.id === updated.id ? updated : o)));
      this.cancellingId.set(null);
    },
    error: () => {
      this.cancellingId.set(null);
      this.toast.show('Could not cancel the order. Please try again.');
    }
  });
}

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getMyOrders().subscribe({
      next: list => { this.orders.set(list); this.loading.set(false); },
      error: () => { this.error.set('Could not load your orders.'); this.loading.set(false); }
    });
  }
}
