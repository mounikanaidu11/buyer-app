import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/user.model';

const TOKEN_KEY = 'buyer_token';
const USER_KEY = 'buyer_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private api = environment.apiUrl;

  private _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private _user = signal<User | null>(this.readUser());

  token = this._token.asReadonly();
  currentUser = this._user.asReadonly();
  isLoggedIn = computed(() => !!this._token());

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.api}/register`, data)
    //   .pipe(tap(res => this.saveSession(res)));
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.api}/login`, data)
      .pipe(tap(res => this.saveSession(res)));
  }
  loginWithGoogle(credential: string): Observable<AuthResponse> {
    const profile = this.decodeJwt(credential);
    const password = `G!${profile.sub}aA1`;

    return this.http
      .get<User[]>(`${this.api}/users`, { params: { email: profile.email } })
      .pipe(
        switchMap(users =>
          users.length
            ? this.login({ email: profile.email, password })
            : this.http
                .post<AuthResponse>(`${this.api}/register`, {
                  name: profile.name,
                  email: profile.email,
                  password
                })
                .pipe(tap(res => this.saveSession(res)))
        )
      );
  }

  clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  this._token.set(null);
  this._user.set(null);
}

    logout(): void {
    this.clearSession();
    this.router.navigate(['/auth/login']);
}

  private saveSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this._token.set(res.accessToken);
    this._user.set(res.user);
  }
   private decodeJwt(token: string): { sub: string; email: string; name: string } {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  }

  private readUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
  sendOtp(email: string): Observable<unknown> {
  return this.http.post(`${environment.otpUrl}/otp/send`, { email });
  }

  verifyOtp(email: string, code: string): Observable<AuthResponse> {
  return this.http.post<{ email: string; password: string }>(`${environment.otpUrl}/otp/verify`, { email, code }).pipe(switchMap(cred => this.login({ email: cred.email, password: cred.password })));
  }
}