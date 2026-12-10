import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderRow, OrderService } from '../order.service';
import { supabase } from '../supabase';

export interface BackendProduct {
  id: number;
  productname: string;
  product_description: string;
  product_category: string;
  productsub_category: string;
  product_photo: string;
  publish_status: string;
  product_price: string;
  product_sell_price: string;
}

export interface CategoryCard {
  name: string;
  sub: string;
  photo: string;
}

@Component({
  selector: 'app-site-products',
  imports: [FormsModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class SiteProducts implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly route = inject(ActivatedRoute);

  protected readonly products = signal<BackendProduct[]>([]);
  protected readonly categoryCards = signal<CategoryCard[]>([]);
  protected readonly selectedCategory = signal<string>('All');
  protected readonly priceRange = signal<string>('all');
  protected readonly sortBy = signal<string>('default');
  protected readonly searchQuery = signal<string>('');
  protected readonly loading = signal<boolean>(true);

  // Quick Order & Success Modals
  protected readonly modalProduct = signal<BackendProduct | null>(null);
  protected readonly customerName = signal<string>(this.orderService.currentUser());
  protected readonly orderQty = signal<number>(1);
  protected readonly modalError = signal<string>('');
  protected readonly placedOrder = signal<OrderRow | null>(null);

  protected readonly filteredProducts = computed(() => {
    const cat = this.selectedCategory();
    const q = this.searchQuery().trim().toLowerCase();
    const range = this.priceRange();
    const sort = this.sortBy();

    const list = this.products().filter((p) => {
      const matchesCat = cat === 'All' || p.product_category === cat;
      const matchesSearch =
        !q ||
        (p.productname || '').toLowerCase().includes(q) ||
        (p.product_description || '').toLowerCase().includes(q) ||
        (p.product_category || '').toLowerCase().includes(q);

      const price = this.getNumericPrice(p);
      let matchesPrice = true;
      if (range === 'under300') matchesPrice = price < 300;
      else if (range === '300to700') matchesPrice = price >= 300 && price <= 700;
      else if (range === 'above700') matchesPrice = price > 700;

      return matchesCat && matchesSearch && matchesPrice;
    });

    if (sort === 'low') {
      return [...list].sort((a, b) => this.getNumericPrice(a) - this.getNumericPrice(b));
    }
    if (sort === 'high') {
      return [...list].sort((a, b) => this.getNumericPrice(b) - this.getNumericPrice(a));
    }
    return list;
  });

  async ngOnInit(): Promise<void> {
    this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('category');
      if (cat) {
        this.selectedCategory.set(cat);
      }
    });
    await Promise.all([this.loadCategories(), this.loadProducts()]);
  }

  private async loadCategories(): Promise<void> {
    const { data } = await supabase
      .from('categorytbl')
      .select('category, subcategory, category_photo, category_status')
      .order('id', { ascending: true });

    const seen = new Set<string>();
    const cards: CategoryCard[] = [];
    for (const row of data ?? []) {
      const name = (row.category || '').trim();
      if (!name || seen.has(name)) continue;
      if ((row.category_status || 'Active').toLowerCase() !== 'active') continue;
      seen.add(name);
      cards.push({
        name,
        sub: row.subcategory || 'Bakery',
        photo: row.category_photo || '/images/bakery-cake.jpg',
      });
    }
    this.categoryCards.set(cards);
  }

  private async loadProducts(): Promise<void> {
    this.loading.set(true);
    const { data, error } = await supabase
      .from('productTbl')
      .select(
        'id, productname, product_description, product_category, productsub_category, product_photo, publish_status, product_price, product_sell_price'
      )
      .order('id', { ascending: false });

    this.loading.set(false);
    if (!error && data) {
      this.products.set(
        data.filter((p) => (p.publish_status || 'Active').toLowerCase() !== 'inactive')
      );
    }
  }

  private getNumericPrice(p: BackendProduct): number {
    const raw = p.product_sell_price || p.product_price || '0';
    return parseFloat(raw.replace(/[^0-9.]/g, '')) || 0;
  }

  protected openOrderModal(product: BackendProduct): void {
    this.modalProduct.set(product);
    this.customerName.set(this.orderService.currentUser());
    this.orderQty.set(1);
    this.modalError.set('');
  }

  protected closeOrderModal(): void {
    this.modalProduct.set(null);
  }

  protected closeSuccessModal(): void {
    this.placedOrder.set(null);
  }

  protected async submitOrder(event: Event): Promise<void> {
    event.preventDefault();
    const product = this.modalProduct();
    const name = this.customerName().trim();

    if (!product) return;
    if (!name) {
      this.modalError.set('Please enter your name to place the order.');
      return;
    }

    try {
      const customer = await this.orderService.loginOrCreateCustomer(name);
      const price = product.product_sell_price || product.product_price || '0';

      const created = await this.orderService.placeOrder({
        customer,
        product_id: product.id,
        product_name: product.productname,
        qty: Number(this.orderQty()) || 1,
        unit_price: `₹${price}`,
      });

      this.closeOrderModal();
      this.placedOrder.set(created);
    } catch (err: unknown) {
      this.modalError.set(
        err instanceof Error ? err.message : 'Could not place order.'
      );
    }
  }
}
