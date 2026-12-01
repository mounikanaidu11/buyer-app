import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  options = signal<ConfirmOptions | null>(null);
  private resolver: ((value: boolean) => void) | null = null;

  ask(options: ConfirmOptions): Promise<boolean> {
    this.options.set(options);
    return new Promise<boolean>(resolve => (this.resolver = resolve));
  }

  answer(value: boolean): void {
    this.resolver?.(value);
    this.resolver = null;
    this.options.set(null);
  }
}