import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  imports: [],
  selector: 'app-google-button',
  styleUrl: './google-button.scss',
  templateUrl: './google-button.html',
})
export class GoogleButton {
   private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  host = viewChild.required<ElementRef<HTMLElement>>('host');
  error = signal('');

  ngAfterViewInit(): void {
    this.render(0);
  }

  // the Google script loads async, so retry for a few seconds
  private render(attempt: number): void {
    const google = (window as any).google;
    if (!google?.accounts?.id) {
      if (attempt < 20) setTimeout(() => this.render(attempt + 1), 250);
      else this.error.set('Google sign-in could not load. Check your connection.');
      return;
    }

    google.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (res: { credential: string }) => this.handle(res.credential)
    });
    google.accounts.id.renderButton(this.host().nativeElement, {
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      width: 320
    });
  }

  private handle(credential: string): void {
    console.log('google token received');
    this.error.set('');
    this.auth.loginWithGoogle(credential).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/products';
        this.router.navigateByUrl(returnUrl);
      },
      error: err =>
        this.error.set(
          err.status === 400
            ? 'This email is registered with a password. Please log in with email and password.'
            : 'Google sign-in failed. Please try again.'
        )
    });
  }
}
