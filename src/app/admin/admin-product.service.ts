import { Injectable, signal } from '@angular/core';

export interface AdminProduct {
  id: number;
  name: string;
  category: 'Electronics' | 'Fashion' | 'Accessories';
  price: number;
  originalPrice: number;
  stock: number;
  image: string;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminProductService {
  readonly products = signal<AdminProduct[]>([
    {
      id: 1,
      name: 'Wireless Headphones',
      category: 'Electronics',
      price: 2499,
      originalPrice: 3499,
      stock: 24,
      image: '/images/product-headphones.jpg',
      description: '30-hour battery life with clear studio sound.',
    },
    {
      id: 2,
      name: 'Minimalist Smart Watch',
      category: 'Electronics',
      price: 3999,
      originalPrice: 4999,
      stock: 15,
      image: '/images/product-watch.jpg',
      description: 'Fitness tracking, notifications, and 7-day battery.',
    },
    {
      id: 3,
      name: 'Classic Running Sneakers',
      category: 'Fashion',
      price: 1899,
      originalPrice: 2499,
      stock: 18,
      image: '/images/product-shoes.jpg',
      description: 'Lightweight cushioned sole for everyday comfort.',
    },
    {
      id: 4,
      name: 'Everyday Laptop Backpack',
      category: 'Fashion',
      price: 1499,
      originalPrice: 1999,
      stock: 4,
      image: '/images/product-backpack.jpg',
      description: 'Water-resistant fabric with padded 15-inch sleeve.',
    },
    {
      id: 5,
      name: 'Polarized Sunglasses',
      category: 'Accessories',
      price: 799,
      originalPrice: 1199,
      stock: 32,
      image: '/images/product-sunglasses.jpg',
      description: 'UV400 protection with lightweight matte frame.',
    },
  ]);

  getById(id: number): AdminProduct | undefined {
    return this.products().find((p) => p.id === id);
  }

  addProduct(item: Omit<AdminProduct, 'id'>): void {
    const nextId =
      this.products().reduce((max, p) => (p.id > max ? p.id : max), 0) + 1;
    this.products.update((list) => [{ id: nextId, ...item }, ...list]);
  }

  updateProduct(id: number, updated: Omit<AdminProduct, 'id'>): void {
    this.products.update((list) =>
      list.map((p) => (p.id === id ? { id, ...updated } : p))
    );
  }

  deleteProduct(id: number): void {
    this.products.update((list) => list.filter((p) => p.id !== id));
  }
}
