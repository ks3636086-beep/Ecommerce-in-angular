import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  // Total items currently in the cart
  readonly count = signal(0);

  addToCart(): void {
    this.count.update((n) => n + 1);
  }

  clearCart(): void {
    this.count.set(0);
  }
}
