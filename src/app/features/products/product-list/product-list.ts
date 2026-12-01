import { Component, computed, inject, signal } from '@angular/core';
import { WelcomeBanner } from '../../../shared/components/welcome-banner/welcome-banner';
import { ProductService } from '../../../core/services/product.service';
import { Category, Product } from '../../../core/models/product.model';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, catchError, combineLatest, debounceTime, distinctUntilChanged, merge, of, startWith, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductCard } from '../product-card/product-card';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';

@Component({
  imports: [WelcomeBanner,ReactiveFormsModule,ProductCard,Spinner,EmptyState],
  selector: 'app-product-list',
  styleUrl: './product-list.scss',
  templateUrl: './product-list.html',
})
export class ProductList {
   private api = inject(ProductService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  error = signal('');
  pageSize = 8;
  total = signal(0);
  page = signal(1);
  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize)));

  sortOptions = [
    { label: 'Price: Low to High', sort: 'price', order: 'asc' as const },
    { label: 'Price: High to Low', sort: 'price', order: 'desc' as const },
    { label: 'Name: A to Z', sort: 'name', order: 'asc' as const }
  ];

  search = new FormControl('', { nonNullable: true });
  category = new FormControl('', { nonNullable: true });
  sortIndex = new FormControl(0, { nonNullable: true });

  private refresh$ = new BehaviorSubject(0);
  private page$ = new BehaviorSubject(1);

  constructor() {
    this.api.getCategories()
      .pipe(catchError(() => of([] as Category[])), takeUntilDestroyed())
      .subscribe(c => this.categories.set(c));

    combineLatest([
      this.search.valueChanges.pipe(startWith(''), debounceTime(400), distinctUntilChanged()),
      this.category.valueChanges.pipe(startWith('')),
      this.sortIndex.valueChanges.pipe(startWith(0)),
      this.refresh$,
      this.page$
    ])
      .pipe(
        tap(() => { this.loading.set(true); this.error.set(''); }),
        switchMap(([q, categoryId, i, _r, page]) =>
        this.api.getProductsPage({ q, categoryId, sort: this.sortOptions[i].sort, order: this.sortOptions[i].order },page,
        this.pageSize
        ).pipe(
        catchError(() => {
        this.error.set('Could not load products. Please try again.');
        return of({ items: [] as Product[], total: 0 });
        })
        )
        ),
        takeUntilDestroyed()
      )
      .subscribe(res => {
      this.products.set(res.items);
      this.total.set(res.total);
      this.loading.set(false);
    });
    merge(this.search.valueChanges, this.category.valueChanges, this.sortIndex.valueChanges)
  .pipe(takeUntilDestroyed())
  .subscribe(() => this.goTo(1));
  }

  retry(): void {
    this.refresh$.next(this.refresh$.value + 1);
  }
  goTo(p: number): void {
  const clamped = Math.min(Math.max(1, p), this.totalPages());
  this.page.set(clamped);
  this.page$.next(clamped);
}
}
