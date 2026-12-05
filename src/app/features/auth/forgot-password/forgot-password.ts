import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FieldError } from '../../../shared/components/field-error/field-error';

@Component({
  imports: [FieldError,ReactiveFormsModule,RouterLink],
  selector: 'app-forgot-password',
  styleUrl: './forgot-password.scss',
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
    private fb = inject(FormBuilder).nonNullable;
  private auth = inject(AuthService);
  private router = inject(Router);

  step = signal<'email' | 'otp'>('email');
  loading = signal(false);
  error = signal('');
  info = signal('');

  emailForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  otpForm = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
  });

  sendCode(): void {
    this.error.set('');
    this.info.set('');
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.sendOtp(this.emailForm.getRawValue().email).subscribe({
      next: () => {
        this.loading.set(false);
        this.step.set('otp');
        this.info.set('We sent a 6-digit code to your email.');
      },
      error: err => {
        this.loading.set(false);
        this.error.set(
          err.status === 404
            ? 'No account found with this email.'
            : 'Could not send the code. Please try again.'
        );
      }
    });
  }

  verify(): void {
    this.error.set('');
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.verifyOtp(this.emailForm.getRawValue().email, this.otpForm.getRawValue().code).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/products');
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Could not verify the code. Please try again.');
      }
    });
  }

  changeEmail(): void {
    this.step.set('email');
    this.otpForm.reset();
    this.error.set('');
    this.info.set('');
  }
}
