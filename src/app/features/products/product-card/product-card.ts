import { Component, inject, input } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { Router, RouterLink } from '@angular/router';
import { WishlistService } from '../../../core/services/wishlist.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  imports: [RouterLink],
  selector: 'app-product-card',
  host: { class: 'block' },
  styleUrl: './product-card.scss',
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
  wishlist = inject(WishlistService);
  private auth = inject(AuthService);
  private router = inject(Router);

toggleWish(event: Event): void {
  event.preventDefault();
  if (!this.auth.isLoggedIn()) {
    this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
    return;
  }
  this.wishlist.toggle(this.product());
}
}
