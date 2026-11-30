import { Component, inject, signal } from '@angular/core';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { FieldError } from '../../../shared/components/field-error/field-error';

@Component({
  imports: [Spinner, EmptyState, FieldError,ReactiveFormsModule],
  selector: 'app-checkout',
  styleUrl: './checkout.scss',
  templateUrl: './checkout.html',
})
export class Checkout {
  cart = inject(CartService);
  private orders = inject(OrderService);
  private router = inject(Router);
  private fb = inject(FormBuilder).nonNullable;

  submitting = signal(false);
  error = signal('');

  form = this.fb.group({
    fullName: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    addressLine: ['', [Validators.required, Validators.minLength(5)]],
    city: ['', Validators.required],
    pincode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
  });

  placeOrder(): void {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.cart.items().length === 0) return;

    this.submitting.set(true);
    this.orders.placeOrder(this.form.getRawValue()).subscribe({
      next: order => this.router.navigate(['/orders/success', order.id]),
      error: () => {
        this.submitting.set(false);
        this.error.set('Could not place your order. Please try again.');
      }
    });
  }
}
