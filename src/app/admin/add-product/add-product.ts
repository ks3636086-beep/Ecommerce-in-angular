import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminProductService } from '../admin-product.service';

@Component({
  selector: 'app-add-product',
  imports: [FormsModule, RouterLink],
  templateUrl: './add-product.html',
  styleUrl: './add-product.css',
})
export class AddProduct implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(AdminProductService);

  protected readonly editingId = signal<number | null>(null);
  protected readonly name = signal('');
  protected readonly category = signal<'Electronics' | 'Fashion' | 'Accessories'>('Electronics');
  protected readonly price = signal<number>(999);
  protected readonly originalPrice = signal<number>(1299);
  protected readonly stock = signal<number>(10);
  protected readonly image = signal('/images/product-headphones.jpg');
  protected readonly description = signal('');
  protected readonly errorMsg = signal('');

  protected readonly sampleImages = [
    { label: 'Headphones', path: '/images/product-headphones.jpg' },
    { label: 'Smart Watch', path: '/images/product-watch.jpg' },
    { label: 'Running Sneakers', path: '/images/product-shoes.jpg' },
    { label: 'Backpack', path: '/images/product-backpack.jpg' },
    { label: 'Sunglasses', path: '/images/product-sunglasses.jpg' },
    { label: 'Water Bottle', path: '/images/product-bottle.jpg' },
  ];

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      const existing = this.productService.getById(id);
      if (existing) {
        this.editingId.set(existing.id);
        this.name.set(existing.name);
        this.category.set(existing.category);
        this.price.set(existing.price);
        this.originalPrice.set(existing.originalPrice);
        this.stock.set(existing.stock);
        this.image.set(existing.image);
        this.description.set(existing.description);
      }
    }
  }

  protected async saveProduct(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.name().trim() || !this.description().trim()) {
      this.errorMsg.set('Please enter product name and description.');
      return;
    }

    const payload = {
      name: this.name().trim(),
      category: this.category(),
      price: Number(this.price()) || 0,
      originalPrice: Number(this.originalPrice()) || 0,
      stock: Number(this.stock()) || 0,
      image: this.image().trim() || '/images/product-headphones.jpg',
      description: this.description().trim(),
    };

    const id = this.editingId();
    if (id !== null) {
      this.productService.updateProduct(id, payload);
    } else {
      this.productService.addProduct(payload);
    }

    await this.router.navigate(['/admin/products']);
  }
}
