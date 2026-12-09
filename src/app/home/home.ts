import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CartService } from '../cart.service';
import { supabase } from '../supabase'; // folder level ke hisaab se path check karein (jaise ../supabase ya ../../supabase)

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
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly cart = inject(CartService);

  protected readonly addedMsg = signal('');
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
      price: '$7.00',
      image: '/images/menu-redvelvet.jpg',
    },
    {
      id: 102,
      category: 'Cakes',
      name: 'Chocolate',
      subtitle: 'Fudge Cake',
      description: 'Rich dark chocolate sponge with silky ganache.',
      price: '$7.00',
      image: '/images/menu-fudge.jpg',
    },
    {
      id: 103,
      category: 'Cakes',
      name: 'Carrot Cake',
      subtitle: 'Spiced Walnut',
      description: 'Moist spiced carrot cake topped with cream cheese.',
      price: '$6.50',
      image: '/images/menu-carrot.jpg',
    },
    {
      id: 104,
      category: 'Cakes',
      name: 'Butterscotch',
      subtitle: 'Cake',
      description: 'Golden caramel sponge with crunchy praline.',
      price: '$6.50',
      image: '/images/menu-butterscotch.jpg',
    },
    {
      id: 201,
      category: 'Pastries',
      name: 'Classic Croissant',
      subtitle: 'Butter Flaky',
      description: 'Golden laminated pastry baked crisp every morning.',
      price: '$4.00',
      image: '/images/bakery-croissant.jpg',
    },
    {
      id: 202,
      category: 'Pastries',
      name: 'Blueberry Tart',
      subtitle: 'Fresh Berry',
      description: 'Crisp tart shell with vanilla custard and berries.',
      price: '$6.00',
      image: '/images/bakery-tart.jpg',
    },
    {
      id: 203,
      category: 'Pastries',
      name: 'Vanilla Cupcake',
      subtitle: 'Swirl Frosting',
      description: 'Light sponge topped with whipped buttercream.',
      price: '$4.50',
      image: '/images/bakery-cupcake.jpg',
    },
    {
      id: 204,
      category: 'Pastries',
      name: 'Strawberry Macaron',
      subtitle: 'French Classic',
      description: 'Delicate almond meringue filled with berry cream.',
      price: '$3.50',
      image: '/images/bakery-macaron.jpg',
    },
    {
      id: 301,
      category: 'Cookies',
      name: 'Strawberry Macaron',
      subtitle: 'Box of 4',
      description: 'Crisp almond shells with velvety berry ganache.',
      price: '$5.50',
      image: '/images/bakery-macaron.jpg',
    },
    {
      id: 302,
      category: 'Cookies',
      name: 'Choco Chip',
      subtitle: 'Butter Cookie',
      description: 'Soft-baked golden cookies loaded with dark chocolate.',
      price: '$3.50',
      image: '/images/menu-fudge.jpg',
    },
    {
      id: 303,
      category: 'Cookies',
      name: 'Caramel Crunch',
      subtitle: 'Biscuit',
      description: 'Toasted butterscotch cookies with sea salt.',
      price: '$4.00',
      image: '/images/menu-butterscotch.jpg',
    },
    {
      id: 304,
      category: 'Cookies',
      name: 'Spiced Walnut',
      subtitle: 'Cookie',
      description: 'Warm cinnamon-spiced cookies with roasted walnuts.',
      price: '$4.25',
      image: '/images/menu-carrot.jpg',
    },
    {
      id: 401,
      category: 'Breads',
      name: 'Classic Croissant',
      subtitle: 'French Butter',
      description: 'Flaky, golden-baked layers made with pure butter.',
      price: '$4.00',
      image: '/images/bakery-croissant.jpg',
    },
    {
      id: 402,
      category: 'Breads',
      name: 'Brioche Loaf',
      subtitle: 'Artisan Bake',
      description: 'Pillow-soft golden brioche baked fresh each morning.',
      price: '$5.50',
      image: '/images/hero-croissant.png',
    },
    {
      id: 403,
      category: 'Breads',
      name: 'Berry Tartlet',
      subtitle: 'Sweet Crust',
      description: 'Crisp baked pastry crust with fresh blueberries.',
      price: '$5.00',
      image: '/images/bakery-tart.jpg',
    },
    {
      id: 404,
      category: 'Breads',
      name: 'Chocolate Swirl',
      subtitle: 'Babka',
      description: 'Braided sweet bread layered with dark chocolate.',
      price: '$6.25',
      image: '/images/bakery-cake.jpg',
    },
    {
      id: 501,
      category: 'Coffee',
      name: 'Artisan Latte',
      subtitle: 'Hot Brew',
      description: 'Double-shot espresso topped with silky microfoam.',
      price: '$4.50',
      image: '/images/footer-coffee.jpg',
    },
    {
      id: 502,
      category: 'Coffee',
      name: 'Mocha Pairing',
      subtitle: 'Coffee & Cake',
      description: 'Rich espresso paired with chocolate truffle.',
      price: '$6.50',
      image: '/images/bakery-cake.jpg',
    },
    {
      id: 503,
      category: 'Coffee',
      name: 'Vanilla Cappuccino',
      subtitle: 'Creamy Foam',
      description: 'Smooth roast infused with Madagascar vanilla.',
      price: '$4.75',
      image: '/images/bakery-cupcake.jpg',
    },
    {
      id: 504,
      category: 'Coffee',
      name: 'Croissant Combo',
      subtitle: 'Morning Set',
      description: 'Fresh butter croissant served with hot coffee.',
      price: '$7.50',
      image: '/images/bakery-croissant.jpg',
    },
    {
      id: 601,
      category: 'Beverages',
      name: 'Caramel Latte',
      subtitle: 'Signature Sip',
      description: 'Velvety steamed milk with house caramel drizzle.',
      price: '$4.75',
      image: '/images/footer-coffee.jpg',
    },
    {
      id: 602,
      category: 'Beverages',
      name: 'Berry Cooler',
      subtitle: 'Sparkling',
      description: 'Refreshing blueberry infusion over crushed ice.',
      price: '$4.25',
      image: '/images/bakery-tart.jpg',
    },
    {
      id: 603,
      category: 'Beverages',
      name: 'Rose Shake',
      subtitle: 'Chilled',
      description: 'Creamy strawberry milkshake with macaron crumble.',
      price: '$5.25',
      image: '/images/bakery-macaron.jpg',
    },
    {
      id: 604,
      category: 'Beverages',
      name: 'Hot Chocolate',
      subtitle: 'Belgian Dark',
      description: 'Rich melted dark chocolate with whipped cream.',
      price: '$4.95',
      image: '/images/menu-fudge.jpg',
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

  protected addToCart(item: { name: string }): void {
    this.cart.addToCart();
    this.addedMsg.set(`"${item.name}" added to cart!`);
  }
}
