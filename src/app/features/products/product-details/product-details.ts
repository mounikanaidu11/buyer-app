import { Component, effect, inject, input, signal } from '@angular/core';
import { ProductService } from '../../../core/services/product.service';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { Category, Product } from '../../../core/models/product.model';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';


type State = 'loading' | 'ready' | 'notFound' | 'error';

@Component({
  imports: [ ReactiveFormsModule, Spinner,RouterLink],
  selector: 'app-product-details',
  styleUrl: './product-details.scss',
  templateUrl: './product-details.html',
})
export class ProductDetails {
  private api = inject(ProductService);
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private router = inject(Router);

  cartMessage = signal('');
  adding = signal(false);

  id = input.required<string>();

  state = signal<State>('loading');
  product = signal<Product | null>(null);
  categoryName = signal('');

  qty = signal(1);

increase(): void {
  if (this.qty() < 10) this.qty.update(v => v + 1);
}

decrease(): void {
  if (this.qty() > 1) this.qty.update(v => v - 1);
}

  constructor() {
    effect(() => this.load(this.id()));
  }
  increase(): void {
  if (this.quantity.value < 10) this.quantity.setValue(this.quantity.value + 1);
  }

  decrease(): void {
  if (this.quantity.value > 1) this.quantity.setValue(this.quantity.value - 1);
  }

  load(id: string): void {
    this.state.set('loading');
    this.api.getProduct(id).subscribe({
      next: p => {
        this.product.set(p);
        this.state.set('ready');
        this.api.getCategories().subscribe({
          next: cats => this.categoryName.set(cats.find((c: Category) => c.id === p.categoryId)?.name ?? ''),
          error: () => this.categoryName.set('')
        });
      },
      error: err => this.state.set(err.status === 404 ? 'notFound' : 'error')
    });
  }

  addToCart(): void {
  const p = this.product();
  if (!p) return;

  if (!this.auth.isLoggedIn()) {
    this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
    return;
  }

  this.adding.set(true);
  this.cartMessage.set('');
  this.cart.add(p, this.qty()).subscribe({
    next: () => {
      this.adding.set(false);
      this.cartMessage.set('Added to cart');
      this.qty.set(1);
    },
    error: () => {
      this.adding.set(false);
      this.cartMessage.set('Could not add to cart. Please try again.');
    }
  });
}
}
