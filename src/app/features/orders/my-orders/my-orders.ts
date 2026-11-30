import { Component, inject, signal } from '@angular/core';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { DatePipe } from '@angular/common';

@Component({
  imports: [Spinner, EmptyState,DatePipe],
  selector: 'app-my-orders',
  styleUrl: './my-orders.scss',
  templateUrl: './my-orders.html',
})
export class MyOrders {
   private api = inject(OrderService);

  orders = signal<Order[]>([]);
  loading = signal(true);
  error = signal('');

  constructor() {
    this.load();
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
