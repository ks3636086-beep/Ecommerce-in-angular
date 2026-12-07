import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminProduct, AdminProductService } from '../admin-product.service';

@Component({
  selector: 'app-products',
  imports: [FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  protected readonly productService = inject(AdminProductService);

  // --- Add / Edit Product form signals ---
  protected readonly editingId = signal<number | null>(null);
  protected readonly prodName = signal('');
  protected readonly prodDesc = signal('');
  protected readonly prodPrice = signal<number>(999);
  protected readonly prodCategory = signal('Electronics');
  protected readonly prodSubCategory = signal('Headphones');
  protected readonly prodImage = signal('/images/product-headphones.jpg');
  protected readonly prodStatus = signal<'Active' | 'Inactive'>('Active');
  protected readonly prodMsg = signal('');

  // --- Product list filters ---
  protected readonly selectedFilterCategory = signal<string>('All');
  protected readonly searchQuery = signal<string>('');

  protected readonly sampleImages = [
    { label: 'Headphones', path: '/images/product-headphones.jpg' },
    { label: 'Smart Watch', path: '/images/product-watch.jpg' },
    { label: 'Running Sneakers', path: '/images/product-shoes.jpg' },
    { label: 'Backpack', path: '/images/product-backpack.jpg' },
    { label: 'Sunglasses', path: '/images/product-sunglasses.jpg' },
    { label: 'Water Bottle', path: '/images/product-bottle.jpg' },
  ];

  protected readonly uniqueCategoryNames = computed(() => {
    const names = this.productService.categories().map((c) => c.name);
    return Array.from(new Set(names));
  });

  protected readonly subCategoriesForSelected = computed(() => {
    const selected = this.prodCategory();
    return this.productService
      .categories()
      .filter((c) => c.name === selected)
      .map((c) => c.subName);
  });

  protected readonly filterCategories = computed(() => [
    'All',
    ...this.uniqueCategoryNames(),
  ]);

  protected readonly filteredProducts = computed(() => {
    const category = this.selectedFilterCategory();
    const q = this.searchQuery().trim().toLowerCase();

    return this.productService.products().filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subCategory ?? '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  });

  protected onCategoryChange(newCat: string): void {
    this.prodCategory.set(newCat);
    const subs = this.productService
      .categories()
      .filter((c) => c.name === newCat)
      .map((c) => c.subName);
    this.prodSubCategory.set(subs[0] ?? '');
  }

  protected onPhotoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.prodImage.set(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  protected onSaveProduct(event: Event): void {
    event.preventDefault();
    const name = this.prodName().trim();
    const description = this.prodDesc().trim();

    if (!name || !description) {
      this.prodMsg.set('Please enter Product Name and Description.');
      return;
    }

    const price = Number(this.prodPrice()) || 0;
    const payload = {
      name,
      description,
      price,
      originalPrice: Math.round(price * 1.25),
      stock: this.prodStatus() === 'Active' ? 15 : 0,
      category: this.prodCategory(),
      subCategory: this.prodSubCategory(),
      image: this.prodImage() || '/images/product-headphones.jpg',
      status: this.prodStatus(),
    };

    const id = this.editingId();
    if (id !== null) {
      this.productService.updateProduct(id, payload);
      this.prodMsg.set(`Product "${name}" updated!`);
    } else {
      this.productService.addProduct(payload);
      this.prodMsg.set(`Product "${name}" added!`);
    }

    this.resetProductForm();
  }

  protected onEditProduct(product: AdminProduct): void {
    this.editingId.set(product.id);
    this.prodName.set(product.name);
    this.prodDesc.set(product.description);
    this.prodPrice.set(product.price);
    this.prodCategory.set(product.category);
    this.prodSubCategory.set(product.subCategory ?? '');
    this.prodImage.set(product.image);
    this.prodStatus.set(product.status ?? 'Active');
    this.prodMsg.set(`Editing "${product.name}"`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelEdit(): void {
    this.resetProductForm();
    this.prodMsg.set('');
  }

  protected onDeleteProduct(product: AdminProduct): void {
    this.productService.deleteProduct(product.id);
    if (this.editingId() === product.id) {
      this.resetProductForm();
    }
    this.prodMsg.set(`"${product.name}" deleted.`);
  }

  private resetProductForm(): void {
    this.editingId.set(null);
    this.prodName.set('');
    this.prodDesc.set('');
    this.prodPrice.set(999);
    this.prodStatus.set('Active');
    this.prodImage.set('/images/product-headphones.jpg');
  }
}
