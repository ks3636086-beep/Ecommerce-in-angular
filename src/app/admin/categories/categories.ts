import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminCategory, AdminProductService } from '../admin-product.service';

@Component({
  selector: 'app-categories',
  imports: [FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories {
  protected readonly productService = inject(AdminProductService);

  protected readonly editingId = signal<number | null>(null);
  protected readonly catName = signal('');
  protected readonly catSubName = signal('');
  protected readonly catPosition = signal<number>(6);
  protected readonly searchQuery = signal('');
  protected readonly statusMsg = signal('');

  protected readonly filteredCategories = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.productService.categories().filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.subName.toLowerCase().includes(q)
      );
    });
  });

  protected onSaveCategory(event: Event): void {
    event.preventDefault();
    const name = this.catName().trim();
    const subName = this.catSubName().trim();
    const position = Number(this.catPosition()) || 1;

    if (!name || !subName) {
      this.statusMsg.set('Please enter both Category Name and Sub Name.');
      return;
    }

    const id = this.editingId();
    if (id !== null) {
      this.productService.updateCategory(id, { name, subName, position });
      this.statusMsg.set(`Category "${name} → ${subName}" updated!`);
    } else {
      this.productService.addCategory({ name, subName, position });
      this.statusMsg.set(`Category "${name} → ${subName}" added!`);
    }

    this.resetForm();
  }

  protected onEditCategory(cat: AdminCategory): void {
    this.editingId.set(cat.id);
    this.catName.set(cat.name);
    this.catSubName.set(cat.subName);
    this.catPosition.set(cat.position);
    this.statusMsg.set(`Editing "${cat.name} → ${cat.subName}"`);
  }

  protected cancelEdit(): void {
    this.resetForm();
    this.statusMsg.set('');
  }

  protected onDeleteCategory(cat: AdminCategory): void {
    this.productService.deleteCategory(cat.id);
    if (this.editingId() === cat.id) {
      this.resetForm();
    }
    this.statusMsg.set(`Category "${cat.name} → ${cat.subName}" deleted.`);
  }

  private resetForm(): void {
    this.editingId.set(null);
    this.catName.set('');
    this.catSubName.set('');
    this.catPosition.set(this.productService.categories().length + 1);
  }
}
