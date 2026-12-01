import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, Product, ProductQuery } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  getProducts(query: ProductQuery = {}): Observable<Product[]> {
  let params = new HttpParams();
  if (query.q) params = params.set('q', query.q);
  if (query.categoryId) params = params.set('categoryId', query.categoryId);
  if (query.sort) {
    params = params.set('_sort', query.sort).set('_order', query.order ?? 'asc');
  }
  return this.http.get<Product[]>(`${this.api}/products`, { params });
}
  getProductsPage(query: ProductQuery, page: number, limit: number) {
  let params = new HttpParams().set('_page', page).set('_limit', limit);
  if (query.q) params = params.set('q', query.q);
  if (query.categoryId) params = params.set('categoryId', query.categoryId);
  if (query.sort) params = params.set('_sort', query.sort).set('_order', query.order ?? 'asc');

  return this.http
    .get<Product[]>(`${this.api}/products`, { params, observe: 'response' })
    .pipe(map(res => ({
      items: res.body ?? [],
      total: Number(res.headers.get('X-Total-Count') ?? 0)
    })));
}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.api}/categories`);
  }
  getProduct(id: number | string): Observable<Product> {
    return this.http.get<Product>(`${this.api}/products/${id}`);
    }
}