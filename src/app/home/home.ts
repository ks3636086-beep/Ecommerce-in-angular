import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../cart.service';
import { OrderRow, OrderService } from '../order.service';
import { supabase } from '../supabase'; // folder level ke hisaab se path check karein (jaise ../supabase ya ../../supabase)
import { AiService } from '../ai.service';

export interface BakerySpecial {
  id: number;
  name: string;
  subtitle: string;
  price: string;
  image: string;
}

export interface MenuItem {
  id: number;
  category: string;
  name: string;
  subtitle: string;
  description: string;
  price: string;
  image: string;
}

export interface CatalogProduct {
  id: number;
  category: string;
  name: string;
  description: string;
  price: string;
  image: string;
}

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly cart = inject(CartService);
  private readonly orderService = inject(OrderService);

  private readonly ai = inject(AiService); protected readonly aiReply = signal('');
  protected readonly chatOpen = signal(false);
  protected readonly chatInput = signal('');
  protected readonly chatLoading = signal(false);
  protected readonly chatMessages = signal<{ sender: 'user' | 'ai'; text: string }[]>([
    {
      sender: 'ai',
      text: 'Hi! Main aapki bakery assistant hoon. Cakes, pastries ya menu ke baare mein kya jaanna hai?',
    },
  ]);


  protected readonly addedMsg = signal('');
  protected readonly modalProduct = signal<CatalogProduct | null>(null);
  protected readonly customerName = signal(this.orderService.currentUser());
  protected readonly orderQty = signal(1);
  protected readonly modalError = signal('');
  protected readonly placedOrder = signal<OrderRow | null>(null);
  protected readonly menuTabs = ['Cakes', 'Pastries', 'Cookies', 'Breads', 'Coffee', 'Beverages'] as const;
  protected readonly activeMenuTab = signal<string>('Cakes');
  protected readonly activeSlideIndex = signal<number>(0);
  protected readonly productFilterTabs = ['All', 'Cakes', 'Pastries', 'Cookies', 'Coffee'] as const;
  protected readonly selectedProductCat = signal<string>('All');

  // Live data from Supabase 'categorytbl'
  protected readonly specials = signal<BakerySpecial[]>([]);

  // Live data from Supabase 'productTbl'
  protected readonly catalogProducts = signal<CatalogProduct[]>([]);

  protected readonly menuItems: MenuItem[] = [
    {
      id: 101,
      category: 'Cakes',
      name: 'Red Velvet Cake',
      subtitle: 'Classic Layer',
      description: 'A timeless classic with cream cheese frosting.',
      price: '?299',
      image: '/images/menu-redvelvet.png',
    },
    {
      id: 102,
      category: 'Cakes',
      name: 'Chocolate',
      subtitle: 'Fudge Cake',
      description: 'Rich dark chocolate sponge with silky ganache.',
      price: '?299',
      image: '/images/menu-fudge.png',
    },
    {
      id: 103,
      category: 'Cakes',
      name: 'Carrot Cake',
      subtitle: 'Spiced Walnut',
      description: 'Moist spiced carrot cake topped with cream cheese.',
      price: '?249',
      image: '/images/menu-carrot.png',
    },
    {
      id: 104,
      category: 'Cakes',
      name: 'Butterscotch',
      subtitle: 'Cake',
      description: 'Golden caramel sponge with crunchy praline.',
      price: '?249',
      image: '/images/menu-butterscotch.png',
    },
    {
      id: 201,
      category: 'Pastries',
      name: 'Classic Croissant',
      subtitle: 'Butter Flaky',
      description: 'Golden laminated pastry baked crisp every morning.',
      price: '?149',
      image: '/images/hero-croissant.png',
    },
    {
      id: 202,
      category: 'Pastries',
      name: 'Blueberry Tart',
      subtitle: 'Fresh Berry',
      description: 'Crisp tart shell with vanilla custard and berries.',
      price: '?229',
      image: '/images/menu-tart.png',
    },
    {
      id: 203,
      category: 'Pastries',
      name: 'Vanilla Cupcake',
      subtitle: 'Swirl Frosting',
      description: 'Light sponge topped with whipped buttercream.',
      price: '?179',
      image: '/images/hero-cupcake.png',
    },
    {
      id: 204,
      category: 'Pastries',
      name: 'Strawberry Macaron',
      subtitle: 'French Classic',
      description: 'Delicate almond meringue filled with berry cream.',
      price: '?129',
      image: '/images/menu-macaron.png',
    },
    {
      id: 301,
      category: 'Cookies',
      name: 'Choco Chip Stack',
      subtitle: 'Warm Baked',
      description: 'Crisp almond shells and golden chocolate chip cookies.',
      price: '?219',
      image: '/images/menu-cookies.png',
    },
    {
      id: 302,
      category: 'Cookies',
      name: 'Strawberry Macaron',
      subtitle: 'Box of 4',
      description: 'Crisp almond shells with velvety berry ganache.',
      price: '?129',
      image: '/images/menu-macaron.png',
    },
    {
      id: 303,
      category: 'Cookies',
      name: 'Caramel Crunch',
      subtitle: 'Butterscotch',
      description: 'Toasted butterscotch treat with sea salt.',
      price: '?149',
      image: '/images/menu-butterscotch.png',
    },
    {
      id: 304,
      category: 'Cookies',
      name: 'Spiced Walnut',
      subtitle: 'Classic Bake',
      description: 'Warm cinnamon-spiced treat with roasted walnuts.',
      price: '?169',
      image: '/images/menu-carrot.png',
    },
    {
      id: 401,
      category: 'Breads',
      name: 'Classic Croissant',
      subtitle: 'French Butter',
      description: 'Flaky, golden-baked layers made with pure butter.',
      price: '?149',
      image: '/images/hero-croissant.png',
    },
    {
      id: 402,
      category: 'Breads',
      name: 'Brioche Loaf',
      subtitle: 'Artisan Bake',
      description: 'Pillow-soft golden brioche baked fresh each morning.',
      price: '?219',
      image: '/images/menu-butterscotch.png',
    },
    {
      id: 403,
      category: 'Breads',
      name: 'Berry Tartlet',
      subtitle: 'Sweet Crust',
      description: 'Crisp baked pastry crust with fresh blueberries.',
      price: '?199',
      image: '/images/menu-tart.png',
    },
    {
      id: 404,
      category: 'Breads',
      name: 'Chocolate Swirl',
      subtitle: 'Babka',
      description: 'Braided sweet bread layered with dark chocolate.',
      price: '?239',
      image: '/images/hero-cake.png',
    },
    {
      id: 501,
      category: 'Coffee',
      name: 'Artisan Latte',
      subtitle: 'Hot Brew',
      description: 'Double-shot espresso topped with silky microfoam.',
      price: '?179',
      image: '/images/menu-coffee.png',
    },
    {
      id: 502,
      category: 'Coffee',
      name: 'Mocha Pairing',
      subtitle: 'Coffee & Cake',
      description: 'Rich espresso paired with chocolate truffle.',
      price: '?249',
      image: '/images/hero-cake.png',
    },
    {
      id: 503,
      category: 'Coffee',
      name: 'Vanilla Cappuccino',
      subtitle: 'Creamy Foam',
      description: 'Smooth roast infused with Madagascar vanilla.',
      price: '?189',
      image: '/images/hero-cupcake.png',
    },
    {
      id: 504,
      category: 'Coffee',
      name: 'Croissant Combo',
      subtitle: 'Morning Set',
      description: 'Fresh butter croissant served with hot coffee.',
      price: '?319',
      image: '/images/hero-croissant.png',
    },
    {
      id: 601,
      category: 'Beverages',
      name: 'Strawberry Shake',
      subtitle: 'Chilled',
      description: 'Creamy iced strawberry shake with whipped cream.',
      price: '?209',
      image: '/images/menu-beverage.png',
    },
    {
      id: 602,
      category: 'Beverages',
      name: 'Caramel Latte',
      subtitle: 'Hot Sip',
      description: 'Velvety steamed milk with house caramel drizzle.',
      price: '?189',
      image: '/images/menu-coffee.png',
    },
    {
      id: 603,
      category: 'Beverages',
      name: 'Berry Cooler',
      subtitle: 'Sparkling',
      description: 'Refreshing blueberry infusion over crushed ice.',
      price: '?169',
      image: '/images/menu-tart.png',
    },
    {
      id: 604,
      category: 'Beverages',
      name: 'Hot Chocolate',
      subtitle: 'Belgian Dark',
      description: 'Rich melted dark chocolate with whipped cream.',
      price: '?195',
      image: '/images/menu-fudge.png',
    },
  ];

  protected readonly currentTabItems = computed(() => {
    const tab = this.activeMenuTab();
    const list = this.menuItems.filter((item) => item.category === tab);
    return list.length >= 4 ? list : this.menuItems.slice(0, 4);
  });

  protected readonly featuredMenuItem = computed(() => {
    const list = this.currentTabItems();
    const idx = this.activeSlideIndex() % list.length;
    return list[idx];
  });

  protected readonly sideMenuItems = computed(() => {
    const list = this.currentTabItems();
    const idx = this.activeSlideIndex() % list.length;
    return [
      list[(idx + 1) % list.length],
      list[(idx + 2) % list.length],
      list[(idx + 3) % list.length],
    ];
  });

  async ngOnInit(): Promise<void> {
    await Promise.all([this.loadSpecialsFromCategories(), this.loadCatalogProducts()]);
  }

  protected async loadSpecialsFromCategories(): Promise<void> {
    const { data, error } = await supabase
      .from('categorytbl')
      .select('id, category, subcategory, category_photo, category_status')
      .order('id', { ascending: true });

    if (error) {
      console.error('Error loading categories:', error.message);
      return;
    }

    const mapped: BakerySpecial[] = (data ?? [])
      .filter((row) => (row.category_status || 'Active').toLowerCase() === 'active')
      .map((row) => ({
        id: row.id,
        name: row.category || '',
        subtitle: row.subcategory || '',
        price: '',
        image: row.category_photo || '/images/bakery-cake.jpg',
      }));

    this.specials.set(mapped);
  }

  protected async loadCatalogProducts(): Promise<void> {
    const { data, error } = await supabase
      .from('productTbl')
      .select(
        'id, productname, product_description, product_category, product_photo, publish_status, product_price, product_sell_price'
      )
      .order('id', { ascending: false });

    if (error) {
      console.error('Error loading products:', error.message);
      return;
    }

    const mapped: CatalogProduct[] = (data ?? [])
      .filter((row) => (row.publish_status || 'Active').toLowerCase() === 'active')
      .map((row) => {
        const rawPrice = (row.product_sell_price || row.product_price || '').trim();
        const formattedPrice = rawPrice
          ? rawPrice.startsWith('₹') || rawPrice.startsWith('$')
            ? rawPrice
            : `₹${rawPrice}`
          : '';

        return {
          id: row.id,
          category: row.product_category || 'General',
          name: row.productname || '',
          description: row.product_description || '',
          price: formattedPrice,
          image: row.product_photo || '/images/bakery-cake.jpg',
        };
      });

    this.catalogProducts.set(mapped);
  }

  protected async askAi() { this.aiReply.set(await this.ai.generateText('Suggest 1 bakery cake special')); }

  protected toggleChat(): void {
    this.chatOpen.update((v) => !v);
  }

  protected async sendChatMessage(event: Event): Promise<void> {
    event.preventDefault();
    const text = this.chatInput().trim();
    if (!text || this.chatLoading()) return;

    this.chatMessages.update((msgs) => [...msgs, { sender: 'user', text }]);
    this.chatInput.set('');
    this.chatLoading.set(true);

    const catalogText = this.catalogProducts()
      .map((p) => `${p.name} (${p.category}, ${p.price || 'Price on request'}) - ${p.description}`)
      .join('; ');

    const prompt = `You are a helpful bakery assistant. Available products: ${catalogText || 'Cakes, pastries, cookies, coffee'}. Customer asks: ${text}. Reply briefly and helpfully in the same language (Hindi/Hinglish/English) as the customer.`;

    const reply = await this.ai.generateText(prompt);
    this.chatMessages.update((msgs) => [
      ...msgs,
      { sender: 'ai', text: reply || 'Abhi reply nahi aa paya, thodi der baad try karein.' },
    ]);
    this.chatLoading.set(false);
  }

  protected readonly filteredCatalog = computed(() => {
    const cat = this.selectedProductCat();
    const all = this.catalogProducts();
    const list =
      cat === 'All'
        ? all
        : all.filter((i) => i.category.toLowerCase() === cat.toLowerCase());
    return list.slice(0, 8);
  });

  protected selectMenuTab(tab: string): void {
    this.activeMenuTab.set(tab);
    this.activeSlideIndex.set(0);
  }

  protected prevMenu(): void {
    const len = this.currentTabItems().length;
    this.activeSlideIndex.update((i) => (i - 1 + len) % len);
  }

  protected nextMenu(): void {
    const len = this.currentTabItems().length;
    this.activeSlideIndex.update((i) => (i + 1) % len);
  }

  protected focusMenuItem(item: MenuItem): void {
    const idx = this.currentTabItems().findIndex((x) => x.id === item.id);
    if (idx >= 0) {
      this.activeSlideIndex.set(idx);
    }
  }

  protected rotateSpecials(dir: 1 | -1): void {
    this.specials.update((list) => {
      if (list.length <= 1) return list;
      if (dir === 1) {
        const [first, ...rest] = list;
        return [...rest, first];
      }
      const last = list[list.length - 1];
      return [last, ...list.slice(0, -1)];
    });
  }

  protected openOrderModal(item: CatalogProduct): void {
    this.modalProduct.set(item);
    this.customerName.set(this.orderService.currentUser());
    this.orderQty.set(1);
    this.modalError.set('');
  }

  protected closeOrderModal(): void {
    this.modalProduct.set(null);
  }

  protected async submitOrder(event: Event): Promise<void> {
    event.preventDefault();
    const item = this.modalProduct();
    const name = this.customerName().trim();
    if (!item) return;
    if (!name) {
      this.modalError.set('Please enter your name to place the order.');
      return;
    }

    try {
      const customer = await this.orderService.loginOrCreateCustomer(name);
      const created = await this.orderService.placeOrder({
        customer,
        product_id: item.id,
        product_name: item.name,
        qty: Number(this.orderQty()) || 1,
        unit_price: item.price || '₹0',
      });

      this.closeOrderModal();
      this.placedOrder.set(created);
    } catch (err: unknown) {
      this.modalError.set(
        err instanceof Error ? err.message : 'Could not place order.'
      );
    }
  }

  protected closeSuccessModal(): void {
    this.placedOrder.set(null);
  }

  protected addToCart(item: { name: string }): void {
    this.cart.addToCart();
    this.addedMsg.set(`"${item.name}" added to cart!`);
  }
}
