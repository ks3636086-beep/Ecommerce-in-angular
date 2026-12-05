import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService } from '../cart.service';

export interface Product {
  id: number;
  name: string;
  category: 'Electronics' | 'Fashion' | 'Accessories';
  price: number;
  originalPrice: number;
  rating: number;
  badge?: string;
  image: string;
  description: string;
}

@Component({
  selector: 'app-home',
  imports: [FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly cart = inject(CartService);

  protected readonly categories = ['All', 'Electronics', 'Fashion', 'Accessories'] as const;
  protected readonly selectedCategory = signal<string>('All');
  protected readonly searchQuery = signal<string>('');
  protected readonly addedProductName = signal<string>('');
  protected readonly newsletterEmail = signal<string>('');
  protected readonly newsletterMessage = signal<string>('');

  protected readonly products: Product[] = [
    {
      id: 1,
      name: 'Wireless Headphones',
      category: 'Electronics',
      price: 2499,
      originalPrice: 3499,
      rating: 4.8,
      badge: 'Best Seller',
      image: '/images/product-headphones.jpg',
      description: '30-hour battery life with clear studio sound.',
    },
    {
      id: 2,
      name: 'Minimalist Smart Watch',
      category: 'Electronics',
      price: 3999,
      originalPrice: 4999,
      rating: 4.7,
      badge: 'New',
      image: '/images/product-watch.jpg',
      description: 'Fitness tracking, notifications, and 7-day battery.',
    },
    {
      id: 3,
      name: 'Classic Running Sneakers',
      category: 'Fashion',
      price: 1899,
      originalPrice: 2499,
      rating: 4.6,
      image: '/images/product-shoes.jpg',
      description: 'Lightweight cushioned sole for everyday comfort.',
    },
    {
      id: 4,
      name: 'Everyday Laptop Backpack',
      category: 'Fashion',
      price: 1499,
      originalPrice: 1999,
      rating: 4.9,
      badge: 'Top Rated',
      image: '/images/product-backpack.jpg',
      description: 'Water-resistant fabric with padded 15-inch sleeve.',
    },
    {
      id: 5,
      name: 'Polarized Sunglasses',
      category: 'Accessories',
      price: 799,
      originalPrice: 1199,
      rating: 4.5,
      badge: '20% Off',
      image: '/images/product-sunglasses.jpg',
      description: 'UV400 protection with lightweight matte frame.',
    },
    {
      id: 6,
      name: 'Insulated Steel Bottle',
      category: 'Accessories',
      price: 649,
      originalPrice: 899,
      rating: 4.8,
      image: '/images/product-bottle.jpg',
      description: 'Keeps drinks cold for 24 hours or hot for 12 hours.',
    },
  ];

  protected readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return this.products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  });

  protected selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  protected addToCart(product: Product): void {
    this.cart.addToCart();
    this.addedProductName.set(`"${product.name}" added to cart!`);
  }

  protected subscribeNewsletter(): void {
    const email = this.newsletterEmail().trim();
    if (!email) {
      this.newsletterMessage.set('Please enter your email address first.');
      return;
    }
    this.newsletterMessage.set(`Thanks for subscribing, ${email}!`);
    this.newsletterEmail.set('');
  }
}
