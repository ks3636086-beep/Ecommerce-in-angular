import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { supabase } from '../../supabase'; // folder depth ke hisaab se adjust karein (jaise ../../../supabase)

export interface CategoryRow {
  id: number;
  created_at?: string;
  category: string;
  subcategory: string;
  category_photo: string;
  category_orderno: string;
  category_status: string;
}

@Component({
  selector: 'app-categories',
  imports: [FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {
  private readonly tableName = 'categorytbl';
  private readonly bucketName = 'category-photos';

  protected readonly categoriesList = signal<CategoryRow[]>([]);
  protected readonly editingId = signal<number | null>(null);

  protected readonly catName = signal('');
  protected readonly catSubName = signal('');
  protected readonly catOrderNo = signal('1');
  protected readonly catStatus = signal('Active');
  protected readonly catPhotoUrl = signal('');
  protected readonly selectedFile = signal<File | null>(null);

  protected readonly searchQuery = signal('');
  protected readonly statusMsg = signal('');
  protected readonly isSaving = signal(false);

  protected readonly filteredCategories = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.categoriesList().filter((c) => {
      if (!q) return true;
      return (
        (c.category || '').toLowerCase().includes(q) ||
        (c.subcategory || '').toLowerCase().includes(q) ||
        (c.category_orderno || '').toLowerCase().includes(q) ||
        (c.category_status || '').toLowerCase().includes(q)
      );
    });
  });

  async ngOnInit(): Promise<void> {
    await this.loadCategories();
  }

  protected async loadCategories(): Promise<void> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('id, created_at, category, subcategory, category_photo, category_orderno, category_status')
      .order('id', { ascending: false });

    if (error) {
      this.statusMsg.set('Load error: ' + error.message);
      return;
    }

    this.categoriesList.set(data ?? []);
  }

  protected onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
  }

  private async uploadPhotoIfSelected(): Promise<string> {
    const file = this.selectedFile();
    if (!file) {
      return this.catPhotoUrl();
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${Date.now()}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(this.bucketName)
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      throw new Error('Photo upload failed: ' + uploadError.message);
    }

    const { data } = supabase.storage.from(this.bucketName).getPublicUrl(filePath);
    return data.publicUrl;
  }

  protected async onSaveCategory(event: Event): Promise<void> {
    event.preventDefault();

    const category = this.catName().trim();
    const subcategory = this.catSubName().trim();
    const category_orderno = String(this.catOrderNo() || '1').trim();
    const category_status = this.catStatus().trim() || 'Active';

    if (!category || !subcategory) {
      this.statusMsg.set('Please enter both Category Name and Sub Name.');
      return;
    }

    this.isSaving.set(true);
    this.statusMsg.set('');

    try {
      const category_photo = await this.uploadPhotoIfSelected();

      const payload = {
        category,
        subcategory,
        category_photo,
        category_orderno,
        category_status,
      };

      const id = this.editingId();
      if (id !== null) {
        const { error } = await supabase
          .from(this.tableName)
          .update(payload)
          .eq('id', id);

        if (error) throw new Error(error.message);
        this.statusMsg.set(`Category "${category}" updated!`);
      } else {
        const { error } = await supabase
          .from(this.tableName)
          .insert([payload]);

        if (error) throw new Error(error.message);
        this.statusMsg.set(`Category "${category}" added!`);
      }

      await this.loadCategories();
      this.resetForm();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      this.statusMsg.set(msg);
    } finally {
      this.isSaving.set(false);
    }
  }

  protected onEditCategory(cat: CategoryRow): void {
    this.editingId.set(cat.id);
    this.catName.set(cat.category || '');
    this.catSubName.set(cat.subcategory || '');
    this.catOrderNo.set(cat.category_orderno || '1');
    this.catStatus.set(cat.category_status || 'Active');
    this.catPhotoUrl.set(cat.category_photo || '');
    this.selectedFile.set(null);
    this.statusMsg.set(`Editing "${cat.category}"`);
  }

  protected cancelEdit(): void {
    this.resetForm();
    this.statusMsg.set('');
  }

  protected async onDeleteCategory(cat: CategoryRow): Promise<void> {
    const { error } = await supabase
      .from(this.tableName)
      .delete()
      .eq('id', cat.id);

    if (error) {
      this.statusMsg.set('Delete error: ' + error.message);
      return;
    }

    if (this.editingId() === cat.id) {
      this.resetForm();
    }

    await this.loadCategories();
    this.statusMsg.set(`Category "${cat.category}" deleted.`);
  }

  private resetForm(): void {
    this.editingId.set(null);
    this.catName.set('');
    this.catSubName.set('');
    this.catOrderNo.set(String(this.categoriesList().length + 1));
    this.catStatus.set('Active');
    this.catPhotoUrl.set('');
    this.selectedFile.set(null);
  }
}
