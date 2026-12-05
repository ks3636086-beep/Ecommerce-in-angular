import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminProduct, AdminProductService } from '../admin-product.service';

@Component({
  selector: 'app-products',
  imports: [FormsModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  private readonly productService = inject(AdminProductService);

  protected readonly categories = ['All', 'Electronics', 'Fashion', 'Accessories'] as const;
  protected readonly selectedCategory = signal<string>('All');
  protected readonly searchQuery = signal<string>('');
  protected readonly toastMsg = signal<string>('');

  protected readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const q = this.searchQuery().trim().toLowerCase();

    return this.productService.products().filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesSearch =
        !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  });

  protected deleteProduct(product: AdminProduct): void {
    this.productService.deleteProduct(product.id);
    this.toastMsg.set(`"${product.name}" deleted.`);
  }
}
