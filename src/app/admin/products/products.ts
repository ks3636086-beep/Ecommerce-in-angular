import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { supabase } from '../../supabase'; // folder path ke hisaab se adjust karein

interface CategoryItem {
  id: number;
  category: string;
  subcategory: string;
  category_status?: string;
}

export interface ProductRow {
  id: number;
  created_at?: string;
  productname: string;
  product_description: string;
  productsub_category: string;
  product_category: string;
  product_photo: string;
  product_seller_name: string;
  publish_status: string;
  product_price: string;
  product_sell_price: string;
}

@Component({
  selector: 'app-products',
  imports: [FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private readonly productsTable = 'productTbl';
  private readonly categoriesTable = 'categorytbl';
  private readonly bucketName = 'category-photos';

  protected readonly categoriesList = signal<CategoryItem[]>([]);
  protected readonly productsList = signal<ProductRow[]>([]);

  // Form signals
  protected readonly editingId = signal<number | null>(null);
  protected readonly prodName = signal('');
  protected readonly prodDesc = signal('');
  protected readonly prodPrice = signal('999');
  protected readonly prodSellPrice = signal('799');
  protected readonly prodSeller = signal('');
  protected readonly prodCategory = signal('');
  protected readonly prodSubCategory = signal('');
  protected readonly prodPhotoUrl = signal('');
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly prodStatus = signal<'Active' | 'Inactive'>('Active');
  protected readonly prodMsg = signal('');
  protected readonly isSaving = signal(false);

  // Filter signals
  protected readonly selectedFilterCategory = signal<string>('All');
  protected readonly searchQuery = signal<string>('');

  protected readonly uniqueCategoryNames = computed(() => {
    const names = this.categoriesList()
      .map((c) => (c.category || '').trim())
      .filter(Boolean);
    return Array.from(new Set(names));
  });

  protected readonly subCategoriesForSelected = computed(() => {
    const selected = this.prodCategory();
    const subs = this.categoriesList()
      .filter((c) => c.category === selected)
      .map((c) => (c.subcategory || '').trim())
      .filter(Boolean);
    return Array.from(new Set(subs));
  });

  protected readonly filterCategories = computed(() => [
    'All',
    ...this.uniqueCategoryNames(),
  ]);

  protected readonly filteredProducts = computed(() => {
    const category = this.selectedFilterCategory();
    const q = this.searchQuery().trim().toLowerCase();

    return this.productsList().filter((p) => {
      const matchesCat = category === 'All' || p.product_category === category;
      const matchesSearch =
        !q ||
        (p.productname || '').toLowerCase().includes(q) ||
        (p.product_category || '').toLowerCase().includes(q) ||
        (p.productsub_category || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  });

  async ngOnInit(): Promise<void> {
    await Promise.all([this.loadCategories(), this.loadProducts()]);
  }

  protected async loadCategories(): Promise<void> {
    const { data, error } = await supabase
      .from(this.categoriesTable)
      .select('id, category, subcategory, category_status')
      .order('id', { ascending: true });

    if (error) {
      this.prodMsg.set('Categories load error: ' + error.message);
      return;
    }

    const rows = data ?? [];
    this.categoriesList.set(rows);

    if (!this.prodCategory() && rows.length > 0) {
      const firstCat = rows[0].category || '';
      this.onCategoryChange(firstCat);
    }
  }

  protected async loadProducts(): Promise<void> {
    const { data, error } = await supabase
      .from(this.productsTable)
      .select(
        'id, created_at, productname, product_description, productsub_category, product_category, product_photo, product_seller_name, publish_status, product_price, product_sell_price'
      )
      .order('id', { ascending: false });

    if (error) {
      this.prodMsg.set('Products load error: ' + error.message);
      return;
    }

    this.productsList.set(data ?? []);
  }

  protected onCategoryChange(newCat: string): void {
    this.prodCategory.set(newCat);
    const subs = this.categoriesList()
      .filter((c) => c.category === newCat)
      .map((c) => c.subcategory)
      .filter(Boolean);
    this.prodSubCategory.set(subs[0] ?? '');
  }

  protected onPhotoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
  }

  private async uploadPhotoIfSelected(): Promise<string> {
    const file = this.selectedFile();
    if (!file) {
      return this.prodPhotoUrl();
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `products/${Date.now()}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(this.bucketName)
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      throw new Error('Photo upload failed: ' + uploadError.message);
    }

    const { data } = supabase.storage.from(this.bucketName).getPublicUrl(filePath);
    return data.publicUrl;
  }

  protected async onSaveProduct(event: Event): Promise<void> {
    event.preventDefault();

    const productname = this.prodName().trim();
    const product_description = this.prodDesc().trim();
    const product_category = this.prodCategory().trim();
    const productsub_category = this.prodSubCategory().trim();

    if (!productname || !product_category) {
      this.prodMsg.set('Please enter Product Name and select a Category.');
      return;
    }

    this.isSaving.set(true);
    this.prodMsg.set('');

    try {
      const product_photo = await this.uploadPhotoIfSelected();

      const payload = {
        productname,
        product_description,
        product_category,
        productsub_category,
        product_photo,
        product_seller_name: this.prodSeller().trim(),
        publish_status: this.prodStatus(),
        product_price: String(this.prodPrice() ?? '0'),
        product_sell_price: String(this.prodSellPrice() ?? '0'),
      };

      const id = this.editingId();
      if (id !== null) {
        const { error } = await supabase
          .from(this.productsTable)
          .update(payload)
          .eq('id', id);

        if (error) throw new Error(error.message);
        this.prodMsg.set(`Product "${productname}" updated!`);
      } else {
        const { error } = await supabase
          .from(this.productsTable)
          .insert([payload]);

        if (error) throw new Error(error.message);
        this.prodMsg.set(`Product "${productname}" added!`);
      }

      await this.loadProducts();
      this.resetProductForm();
    } catch (err: unknown) {
      this.prodMsg.set(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      this.isSaving.set(false);
    }
  }

  protected onEditProduct(product: ProductRow): void {
    this.editingId.set(product.id);
    this.prodName.set(product.productname || '');
    this.prodDesc.set(product.product_description || '');
    this.prodPrice.set(product.product_price || '0');
    this.prodSellPrice.set(product.product_sell_price || '0');
    this.prodSeller.set(product.product_seller_name || '');
    this.prodCategory.set(product.product_category || '');
    this.prodSubCategory.set(product.productsub_category || '');
    this.prodPhotoUrl.set(product.product_photo || '');
    this.selectedFile.set(null);
    this.prodStatus.set(product.publish_status === 'Inactive' ? 'Inactive' : 'Active');
    this.prodMsg.set(`Editing "${product.productname}"`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelEdit(): void {
    this.resetProductForm();
    this.prodMsg.set('');
  }

  protected async onDeleteProduct(product: ProductRow): Promise<void> {
    const { error } = await supabase
      .from(this.productsTable)
      .delete()
      .eq('id', product.id);

    if (error) {
      this.prodMsg.set('Delete error: ' + error.message);
      return;
    }

    if (this.editingId() === product.id) {
      this.resetProductForm();
    }

    await this.loadProducts();
    this.prodMsg.set(`"${product.productname}" deleted.`);
  }

  private resetProductForm(): void {
    this.editingId.set(null);
    this.prodName.set('');
    this.prodDesc.set('');
    this.prodPrice.set('999');
    this.prodSellPrice.set('799');
    this.prodSeller.set('');
    this.prodPhotoUrl.set('');
    this.selectedFile.set(null);
    this.prodStatus.set('Active');

    const firstCat = this.uniqueCategoryNames()[0] ?? '';
    this.onCategoryChange(firstCat);
  }
}
