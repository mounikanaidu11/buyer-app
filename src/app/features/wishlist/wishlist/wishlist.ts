import { Component, inject } from '@angular/core';
import { WishlistService } from '../../../core/services/wishlist.service';
import { WishlistItem } from '../../../core/models/wishlist.model';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { RouterLink } from '@angular/router';

@Component({
  imports: [Spinner, EmptyState,RouterLink],
  selector: 'app-wishlist',
  styleUrl: './wishlist.scss',
  templateUrl: './wishlist.html',
})
export class Wishlist {
   wishlist = inject(WishlistService);

  remove(item: WishlistItem): void {
    this.wishlist.toggle({ id: item.productId } as any);
  }
}
