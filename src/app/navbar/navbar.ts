import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../cart.service';
import { OrderService } from '../order.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private readonly cart = inject(CartService);
  private readonly orderService = inject(OrderService);

  protected readonly currentUser = this.orderService.currentUser;

  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly isDropdownOpen = signal(false);
  protected readonly isMobileMenuOpen = signal(false);
  protected readonly cartCount = this.cart.count;

  protected readonly categories = [
    'Cakes',
    'Cupcakes',
    'Croissants',
    'Macarons',
    'Tarts & Pies',
  ];

  protected toggleSearch(): void {
    this.searchOpen.update((v) => !v);
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  protected toggleDropdown(): void {
    this.isDropdownOpen.update((v) => !v);
  }

  protected closeMenus(): void {
    this.isDropdownOpen.set(false);
    this.isMobileMenuOpen.set(false);
  }

  protected toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((v) => !v);
  }

  protected logout(): void {
    this.orderService.logout();
    this.closeMenus();
  }
}
