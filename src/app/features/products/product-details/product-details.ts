import { Component, effect, inject, input, signal } from '@angular/core';
import { ProductService } from '../../../core/services/product.service';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { Category, Product } from '../../../core/models/product.model';

type State = 'loading' | 'ready' | 'notFound' | 'error';

@Component({
  imports: [ ReactiveFormsModule, Spinner],
  selector: 'app-product-details',
  styleUrl: './product-details.scss',
  templateUrl: './product-details.html',
})
export class ProductDetails {
   private api = inject(ProductService);

  id = input.required<string>();

  state = signal<State>('loading');
  product = signal<Product | null>(null);
  categoryName = signal('');

  quantity = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1), Validators.max(10)]
  });

  constructor() {
    effect(() => this.load(this.id()));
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
    if (this.quantity.invalid) return;
    console.log('add to cart', this.product()?.id, this.quantity.value);
  }
}
