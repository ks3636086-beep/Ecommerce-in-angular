import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered';

export interface AdminOrder {
  id: string;
  customer: string;
  email: string;
  product: string;
  qty: number;
  amount: number;
  date: string;
  status: OrderStatus;
}

@Component({
  selector: 'app-orders',
  imports: [FormsModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders {
  protected readonly statuses = ['All', 'Pending', 'Shipped', 'Delivered'] as const;
  protected readonly selectedStatus = signal<string>('All');
  protected readonly searchQuery = signal<string>('');
  protected readonly toastMsg = signal<string>('');

  protected readonly orders = signal<AdminOrder[]>([
    {
      id: '#ORD-1041',
      customer: 'Ananya Sharma',
      email: 'ananya@example.com',
      product: 'Wireless Headphones',
      qty: 1,
      amount: 2499,
      date: '05 Dec 2026',
      status: 'Delivered',
    },
    {
      id: '#ORD-1042',
      customer: 'Rohan Verma',
      email: 'rohan@example.com',
      product: 'Minimalist Smart Watch',
      qty: 1,
      amount: 3999,
      date: '05 Dec 2026',
      status: 'Shipped',
    },
    {
      id: '#ORD-1043',
      customer: 'Priya Nair',
      email: 'priya@example.com',
      product: 'Everyday Laptop Backpack',
      qty: 2,
      amount: 2998,
      date: '04 Dec 2026',
      status: 'Pending',
    },
    {
      id: '#ORD-1044',
      customer: 'Kabir Mehta',
      email: 'kabir@example.com',
      product: 'Classic Running Sneakers',
      qty: 1,
      amount: 1899,
      date: '04 Dec 2026',
      status: 'Delivered',
    },
    {
      id: '#ORD-1045',
      customer: 'Sneha Joshi',
      email: 'sneha@example.com',
      product: 'Polarized Sunglasses',
      qty: 1,
      amount: 799,
      date: '03 Dec 2026',
      status: 'Pending',
    },
  ]);

  protected readonly filteredOrders = computed(() => {
    const status = this.selectedStatus();
    const q = this.searchQuery().trim().toLowerCase();

    return this.orders().filter((order) => {
      const matchesStatus = status === 'All' || order.status === status;
      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.product.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  });

  protected readonly pendingCount = computed(
    () => this.orders().filter((o) => o.status === 'Pending').length
  );
  protected readonly shippedCount = computed(
    () => this.orders().filter((o) => o.status === 'Shipped').length
  );
  protected readonly deliveredCount = computed(
    () => this.orders().filter((o) => o.status === 'Delivered').length
  );

  protected updateStatus(id: string, newStatus: OrderStatus): void {
    this.orders.update((list) =>
      list.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    );
    this.toastMsg.set(`Order ${id} status updated to ${newStatus}.`);
  }
}
