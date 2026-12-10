import { Injectable, computed, signal } from '@angular/core';
import { supabase } from './supabase';

export interface CustomerUser {
  id: number;
  customer_name: string;
}

export interface OrderRow {
  id: number;
  created_at: string;
  customer_id: number | null;
  customer_name: string;
  product_id: number | null;
  product_name: string;
  qty: number;
  unit_price: string;
  total_amount: string;
  order_status: string;
}

const CUSTOMER_KEY = 'bakebreak_customer';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  readonly currentCustomer = signal<CustomerUser | null>(this.readStoredCustomer());
  readonly currentUser = computed(() => this.currentCustomer()?.customer_name ?? '');
  readonly orders = signal<OrderRow[]>([]);

  async loginOrCreateCustomer(name: string): Promise<CustomerUser> {
    const clean = name.trim();
    if (!clean) {
      throw new Error('Please enter your name.');
    }

    // 1. Check if customer already exists in customerTbl
    const { data: existing, error: findErr } = await supabase
      .from('customerTbl')
      .select('id, customer_name')
      .ilike('customer_name', clean)
      .limit(1)
      .maybeSingle();

    if (findErr) {
      throw new Error(findErr.message);
    }

    if (existing) {
      this.setLoggedInCustomer(existing);
      return existing;
    }

    // 2. Otherwise insert new customer into customerTbl
    const { data: created, error: createErr } = await supabase
      .from('customerTbl')
      .insert([{ customer_name: clean, customer_status: 'Active' }])
      .select('id, customer_name')
      .single();

    if (createErr || !created) {
      throw new Error(createErr?.message || 'Could not save customer.');
    }

    this.setLoggedInCustomer(created);
    return created;
  }

  logout(): void {
    this.currentCustomer.set(null);
    this.orders.set([]);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CUSTOMER_KEY);
    }
  }

  async placeOrder(params: {
    customer: CustomerUser;
    product_id: number | null;
    product_name: string;
    qty: number;
    unit_price: string;
  }): Promise<OrderRow> {
    const qty = Math.max(1, Number(params.qty) || 1);
    const total = this.calculateTotal(params.unit_price, qty);

    const { data, error } = await supabase
      .from('orderTbl')
      .insert([
        {
          customer_id: params.customer.id,
          customer_name: params.customer.customer_name,
          product_id: params.product_id,
          product_name: params.product_name,
          qty,
          unit_price: params.unit_price,
          total_amount: total,
          order_status: 'Pending',
        },
      ])
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'Could not place order.');
    }

    this.orders.update((list) => [data, ...list]);
    return data;
  }

  async loadAllOrders(): Promise<string | null> {
    const { data, error } = await supabase
      .from('orderTbl')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      return error.message;
    }

    this.orders.set(data ?? []);
    return null;
  }

  async loadCustomerOrders(customerId: number): Promise<string | null> {
    const { data, error } = await supabase
      .from('orderTbl')
      .select('*')
      .eq('customer_id', customerId)
      .order('id', { ascending: false });

    if (error) {
      return error.message;
    }

    this.orders.set(data ?? []);
    return null;
  }

  async updateOrderStatus(orderId: number, status: string): Promise<string | null> {
    const { error } = await supabase
      .from('orderTbl')
      .update({ order_status: status })
      .eq('id', orderId);

    if (error) {
      return error.message;
    }

    this.orders.update((list) =>
      list.map((o) => (o.id === orderId ? { ...o, order_status: status } : o))
    );
    return null;
  }

  private setLoggedInCustomer(customer: CustomerUser): void {
    this.currentCustomer.set(customer);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    }
  }

  private calculateTotal(unitPrice: string, qty: number): string {
    const prefix = unitPrice.trim().startsWith('$') ? '$' : '₹';
    const num = parseFloat(unitPrice.replace(/[^0-9.]/g, '')) || 0;
    const total = num * qty;
    return `${prefix}${Number.isInteger(total) ? total : total.toFixed(2)}`;
  }

  private readStoredCustomer(): CustomerUser | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(CUSTOMER_KEY);
      return raw ? (JSON.parse(raw) as CustomerUser) : null;
    } catch {
      return null;
    }
  }
}
