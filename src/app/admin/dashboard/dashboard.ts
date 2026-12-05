import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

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

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly actionMsg = signal('');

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

  protected onQuickAction(label: string): void {
    this.actionMsg.set(`UI Preview: "${label}" clicked.`);
  }
}
