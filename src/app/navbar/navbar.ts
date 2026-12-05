import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  protected readonly searchQuery = signal('');
  protected readonly isDropdownOpen = signal(false);
  protected readonly isMobileMenuOpen = signal(false);
  protected readonly cartCount = signal(2); // Baad mein cart.service.ts se connect hoga

  protected readonly categories = [
    'Electronics',
    'Fashion & Apparel',
    'Home & Kitchen',
    'Beauty & Personal Care',
    'Sports & Fitness'
  ];

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    console.log('Searching for:', this.searchQuery());
  }

  protected toggleDropdown(): void {
    this.isDropdownOpen.update(v => !v);
  }

  protected closeDropdown(): void {
    this.isDropdownOpen.set(false);
  }

  protected toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(v => !v);
  }
}
