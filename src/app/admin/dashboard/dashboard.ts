import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../order.service';
import { supabase } from '../../supabase'; // path apne folder level ke hisaab se check kar lein

interface StatCard {
  label: string;
  value: string;
  note: string;
}

interface ContactMessage {
  id: number;
  created_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly productsTable = 'productTbl';
  private readonly categoriesTable = 'categorytbl';
  private readonly messagesTable = 'contact_messages';

  protected readonly actionMsg = signal('');
  protected readonly ordersError = signal('');
  protected readonly incomingOrders = this.orderService.orders;
  protected readonly contactMessages = signal<ContactMessage[]>([]);
  protected readonly isLoadingMessages = signal(false);
  protected readonly messagesError = signal('');

  protected readonly stats = signal<StatCard[]>([
    { label: 'Total Products', value: '0', note: 'All listed products' },
    { label: 'Categories', value: '0', note: 'Active categories' },
    { label: 'Active Products', value: '0', note: 'Published on site' },
    { label: 'Contact Enquiries', value: '0', note: 'Messages received' },
  ]);

  async ngOnInit(): Promise<void> {
    const [, , ordErr] = await Promise.all([
      this.loadDashboardStats(),
      this.loadContactMessages(),
      this.orderService.loadAllOrders(),
    ]);
    if (ordErr) {
      this.ordersError.set(ordErr);
    }
  }

  protected async updateOrderStatus(orderId: number, status: string): Promise<void> {
    const err = await this.orderService.updateOrderStatus(orderId, status);
    if (err) {
      this.ordersError.set(err);
      return;
    }
    this.actionMsg.set(`Order #${orderId} marked as ${status}.`);
  }

  protected async loadDashboardStats(): Promise<void> {
    const [productsRes, categoriesRes, messagesRes] = await Promise.all([
      supabase.from(this.productsTable).select('id, publish_status'),
      supabase.from(this.categoriesTable).select('id, category'),
      supabase.from(this.messagesTable).select('id'),
    ]);

    const products = productsRes.data ?? [];
    const categories = categoriesRes.data ?? [];
    const messages = messagesRes.data ?? [];

    const totalProducts = products.length;
    const activeProducts = products.filter(
      (p) => (p.publish_status || 'Active').toLowerCase() === 'active'
    ).length;

    const uniqueCategories = new Set(
      categories.map((c) => (c.category || '').trim()).filter(Boolean)
    ).size;

    const totalMessages = messages.length;

    this.stats.set([
      {
        label: 'Total Products',
        value: String(totalProducts),
        note: 'All listed products',
      },
      {
        label: 'Categories',
        value: String(uniqueCategories),
        note: `${categories.length} total entries`,
      },
      {
        label: 'Active Products',
        value: String(activeProducts),
        note: 'Published on site',
      },
      {
        label: 'Contact Enquiries',
        value: String(totalMessages),
        note: 'Messages received',
      },
    ]);
  }

  protected async loadContactMessages(): Promise<void> {
    this.isLoadingMessages.set(true);
    this.messagesError.set('');

    const { data, error } = await supabase
      .from(this.messagesTable)
      .select('id, created_at, name, email, subject, message')
      .order('id', { ascending: false });

    this.isLoadingMessages.set(false);

    if (error) {
      console.error('Error loading messages:', error.message);
      this.messagesError.set(error.message);
      return;
    }

    const rows = data ?? [];
    this.contactMessages.set(rows);
  }

  protected onQuickAction(label: string): void {
    this.actionMsg.set(`Action: "${label}"`);
  }
}
