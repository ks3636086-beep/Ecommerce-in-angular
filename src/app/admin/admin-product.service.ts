import { Injectable, signal } from '@angular/core';

export interface AdminCategory {
  id: number;
  name: string;
  subName: string;
  position: number;
}

export interface AdminProduct {
  id: number;
  name: string;
  category: string;
  subCategory?: string;
  price: number;
  originalPrice: number;
  stock: number;
  image: string;
  description: string;
  status?: 'Active' | 'Inactive';
}

@Injectable({
  providedIn: 'root',
})
export class AdminProductService {
  readonly categories = signal<AdminCategory[]>([
    { id: 1, name: 'Electronics', subName: 'Headphones', position: 1 },
    { id: 2, name: 'Electronics', subName: 'Smart Watches', position: 2 },
    { id: 3, name: 'Fashion', subName: 'Sneakers', position: 3 },
    { id: 4, name: 'Fashion', subName: 'Backpacks', position: 4 },
    { id: 5, name: 'Accessories', subName: 'Sunglasses', position: 5 },
  ]);

  readonly products = signal<AdminProduct[]>([
    {
      id: 1,
      name: 'Wireless Headphones',
      category: 'Electronics',
      subCategory: 'Headphones',
      price: 2499,
      originalPrice: 3499,
      stock: 24,
      image: '/images/product-headphones.jpg',
      description: '30-hour battery life with clear studio sound.',
      status: 'Active',
    },
    {
      id: 2,
      name: 'Minimalist Smart Watch',
      category: 'Electronics',
      subCategory: 'Smart Watches',
      price: 3999,
      originalPrice: 4999,
      stock: 15,
      image: '/images/product-watch.jpg',
      description: 'Fitness tracking, notifications, and 7-day battery.',
      status: 'Active',
    },
    {
      id: 3,
      name: 'Classic Running Sneakers',
      category: 'Fashion',
      subCategory: 'Sneakers',
      price: 1899,
      originalPrice: 2499,
      stock: 18,
      image: '/images/product-shoes.jpg',
      description: 'Lightweight cushioned sole for everyday comfort.',
      status: 'Active',
    },
    {
      id: 4,
      name: 'Everyday Laptop Backpack',
      category: 'Fashion',
      subCategory: 'Backpacks',
      price: 1499,
      originalPrice: 1999,
      stock: 4,
      image: '/images/product-backpack.jpg',
      description: 'Water-resistant fabric with padded 15-inch sleeve.',
      status: 'Active',
    },
    {
      id: 5,
      name: 'Polarized Sunglasses',
      category: 'Accessories',
      subCategory: 'Sunglasses',
      price: 799,
      originalPrice: 1199,
      stock: 32,
      image: '/images/product-sunglasses.jpg',
      description: 'UV400 protection with lightweight matte frame.',
      status: 'Inactive',
    },
  ]);

  addCategory(item: Omit<AdminCategory, 'id'>): void {
    const nextId =
      this.categories().reduce((max, c) => (c.id > max ? c.id : max), 0) + 1;
    this.categories.update((list) =>
      [...list, { id: nextId, ...item }].sort((a, b) => a.position - b.position)
    );
  }

  updateCategory(id: number, updated: Omit<AdminCategory, 'id'>): void {
    this.categories.update((list) =>
      list
        .map((c) => (c.id === id ? { id, ...updated } : c))
        .sort((a, b) => a.position - b.position)
    );
  }

  deleteCategory(id: number): void {
    this.categories.update((list) => list.filter((c) => c.id !== id));
  }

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
