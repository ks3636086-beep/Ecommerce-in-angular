import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { supabase } from '../../supabase'; // path apne folder level ke hisaab se check kar lein (jaise ../supabase ya ../../supabase)

interface StatCard {
  label: string;
  value: string;
  note: string;
}

interface RecentOrder {
  id: string;
  customer: string;
  product: string;
  amount: string;
  status: 'Delivered' | 'Pending' | 'Shipped';
}

interface QuickProduct {
  name: string;
  category: string;
  price: string;
  stock: string;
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
  protected readonly actionMsg = signal('');
  protected readonly contactMessages = signal<ContactMessage[]>([]);
  protected readonly isLoadingMessages = signal(false);
  protected readonly messagesError = signal('');

  protected readonly stats: StatCard[] = [
    { label: 'Total Sales', value: '₹48,250', note: '+12% this month' },
    { label: 'Total Orders', value: '124', note: '18 pending' },
    { label: 'Products', value: '36', note: '6 categories' },
    { label: 'Customers', value: '89', note: '9 new this week' },
  ];

  protected readonly recentOrders: RecentOrder[] = [
    {
      id: '#ORD-1041',
      customer: 'Ananya Sharma',
      product: 'Wireless Headphones',
      amount: '₹2,499',
      status: 'Delivered',
    },
    {
      id: '#ORD-1042',
      customer: 'Rohan Verma',
      product: 'Minimalist Smart Watch',
      amount: '₹3,999',
      status: 'Shipped',
    },
    {
      id: '#ORD-1043',
      customer: 'Priya Nair',
      product: 'Everyday Laptop Backpack',
      amount: '₹1,499',
      status: 'Pending',
    },
    {
      id: '#ORD-1044',
      customer: 'Kabir Mehta',
      product: 'Classic Running Sneakers',
      amount: '₹1,899',
      status: 'Delivered',
    },
  ];

  protected readonly topProducts: QuickProduct[] = [
    { name: 'Wireless Headphones', category: 'Electronics', price: '₹2,499', stock: 'In Stock' },
    { name: 'Minimalist Smart Watch', category: 'Electronics', price: '₹3,999', stock: 'In Stock' },
    { name: 'Everyday Laptop Backpack', category: 'Fashion', price: '₹1,499', stock: 'Low Stock' },
    { name: 'Polarized Sunglasses', category: 'Accessories', price: '₹799', stock: 'In Stock' },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadContactMessages();
  }

  protected async loadContactMessages(): Promise<void> {
    this.isLoadingMessages.set(true);
    this.messagesError.set('');

    const { data, error } = await supabase
      .from('contact_messages')
      .select('id, created_at, name, email, subject, message')
      .order('id', { ascending: false });

    this.isLoadingMessages.set(false);

    if (error) {
      console.error('Error loading messages:', error.message);
      this.messagesError.set(error.message);
      return;
    }

    this.contactMessages.set(data ?? []);
  }

  protected onQuickAction(label: string): void {
    this.actionMsg.set(`UI Preview: "${label}" clicked.`);
  }
}
