import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

export interface BakeryStore {
  id: number;
  name: string;
  city: string;
  locality: string;
  address: string;
  hours: string;
  phone: string;
  isOpen: boolean;
  vegOnly: boolean;
  delivery: boolean;
  pickup: boolean;
}

@Component({
  selector: 'app-order-now',
  imports: [FormsModule, RouterLink],
  templateUrl: './order-now.html',
  styleUrl: './order-now.css',
})
export class OrderNow {
  protected readonly stores: BakeryStore[] = [
    {
      id: 1,
      name: 'Bake Break',
      city: 'Ludhiana',
      locality: 'Sarabha Nagar',
      address: '123 Bakery Lane, Sarabha Nagar, Ludhiana',
      hours: '8:00 AM – 10:00 PM',
      phone: '+91 98765 43210',
      isOpen: true,
      vegOnly: true,
      delivery: true,
      pickup: true,
    },
    {
      id: 2,
      name: 'Bake Break',
      city: 'Chandigarh',
      locality: 'Sector 17',
      address: 'SCO 42, Sector 17 Market, Chandigarh',
      hours: '9:00 AM – 10:30 PM',
      phone: '+91 98765 43211',
      isOpen: true,
      vegOnly: true,
      delivery: true,
      pickup: true,
    },
    {
      id: 3,
      name: 'Bake Break',
      city: 'New Delhi',
      locality: 'Khan Market',
      address: '18B Middle Lane, Khan Market, New Delhi',
      hours: '9:00 AM – 11:00 PM',
      phone: '+91 98765 43212',
      isOpen: true,
      vegOnly: false,
      delivery: true,
      pickup: true,
    },
    {
      id: 4,
      name: 'Bake Break',
      city: 'Mumbai',
      locality: 'Bandra West',
      address: 'Hill Road, Bandra West, Mumbai',
      hours: '8:30 AM – 11:00 PM',
      phone: '+91 98765 43213',
      isOpen: true,
      vegOnly: true,
      delivery: true,
      pickup: false,
    },
  ];

  protected readonly selectedCity = signal('All');
  protected readonly selectedLocality = signal('All');
  protected readonly filterVeg = signal(false);
  protected readonly filterOpen = signal(false);
  protected readonly filterDelivery = signal(false);
  protected readonly selectedStore = signal<BakeryStore>(this.stores[0]);
  protected readonly locationMsg = signal('');

  protected readonly cities = computed(() => [
    'All',
    ...Array.from(new Set(this.stores.map((s) => s.city))),
  ]);

  protected readonly localities = computed(() => {
    const city = this.selectedCity();
    const list =
      city === 'All' ? this.stores : this.stores.filter((s) => s.city === city);
    return ['All', ...Array.from(new Set(list.map((s) => s.locality)))];
  });

  protected readonly filteredStores = computed(() => {
    const city = this.selectedCity();
    const loc = this.selectedLocality();
    return this.stores.filter((s) => {
      if (city !== 'All' && s.city !== city) return false;
      if (loc !== 'All' && s.locality !== loc) return false;
      if (this.filterVeg() && !s.vegOnly) return false;
      if (this.filterOpen() && !s.isOpen) return false;
      if (this.filterDelivery() && !s.delivery) return false;
      return true;
    });
  });

  protected onCityChange(city: string): void {
    this.selectedCity.set(city);
    this.selectedLocality.set('All');
    const first = this.filteredStores()[0];
    if (first) this.selectedStore.set(first);
  }

  protected useMyLocation(): void {
    this.selectedCity.set('Ludhiana');
    this.selectedLocality.set('Sarabha Nagar');
    this.selectedStore.set(this.stores[0]);
    this.locationMsg.set('Nearest bakery selected: Sarabha Nagar, Ludhiana');
  }

  protected selectStore(store: BakeryStore): void {
    this.selectedStore.set(store);
  }
}
