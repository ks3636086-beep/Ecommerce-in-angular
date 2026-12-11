import { UpperCasePipe } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { supabase } from '../supabase';

export interface SpecialityCake {
  id: number;
  collection: string;
  name: string;
  price: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
}

@Component({
  selector: 'app-speciality-cakes',
  imports: [RouterLink, UpperCasePipe],
  templateUrl: './speciality-cakes.html',
  styleUrl: './speciality-cakes.css',
})
export class SpecialityCakes implements OnInit {
  protected readonly showAll = signal(false);
  protected readonly selectedCake = signal<SpecialityCake | null>(null);
  protected readonly expandedDesc = signal(false);
  protected readonly backendCakes = signal<SpecialityCake[]>([]);

  private readonly staticCakes: SpecialityCake[] = [
    {
      id: 1,
      collection: 'BAKE BREAK CLASSICS',
      name: 'After Nine Cake',
      price: '₹1,550',
      shortDesc: 'Rich dark chocolate sponge layered with cool peppermint cream and glossy mint glaze.',
      fullDesc:
        'Our signature After Nine Cake pairs moist Belgian dark chocolate sponge with refreshing garden mint cream and a mirror chocolate-mint glaze, finished with crisp mint leaves.',
      image: '/images/spec-after-nine.jpg',
    },
    {
      id: 2,
      collection: 'BAKE BREAK CLASSICS',
      name: 'Almond Nougatine Cake',
      price: '₹1,700',
      shortDesc:
        'We created the Almond Nougatine Cake to bring together rich flavours of butterscotch, caramelized almonds and vanilla butter cream in one delightful cake.',
      fullDesc:
        'We created the Almond Nougatine Cake to bring together rich flavours of butterscotch, caramelized almonds and vanilla butter cream in one delightful cake. Each bite of this cake offers crunchy praline texture and smooth piped cream rosettes.',
      image: '/images/spec-almond-nougatine.jpg',
    },
    {
      id: 3,
      collection: 'BAKE BREAK CLASSICS',
      name: 'Cappuccino Cake',
      price: '₹1,600',
      shortDesc: 'Velvety espresso mousse cake topped with caramel coffee glaze and roasted beans.',
      fullDesc:
        'Crafted for coffee lovers, our Cappuccino Cake layers freshly brewed espresso sponge with airy coffee-mascarpone mousse and a glossy caramel glaze.',
      image: '/images/spec-cappuccino.jpg',
    },
    {
      id: 4,
      collection: 'BAKE BREAK CLASSICS',
      name: 'Carrot Cake',
      price: '₹1,450',
      shortDesc: 'Warm spiced carrot sponge frosted with tangy cream cheese and roasted walnuts.',
      fullDesc:
        'Moist spiced carrot cake studded with toasted walnuts and warm cinnamon, finished with smooth cream cheese frosting and handcrafted marzipan accents.',
      image: '/images/menu-carrot.png',
    },
    {
      id: 5,
      collection: 'BAKE BREAK CLASSICS',
      name: 'Chocolate Mousse Cake',
      price: '₹1,650',
      shortDesc: 'Silky dark chocolate mousse over rich cocoa sponge with whipped chocolate swirls.',
      fullDesc:
        'Light yet deeply indulgent, our Chocolate Mousse Cake combines airy 70% dark chocolate mousse with tender cocoa sponge and hand-piped ganache.',
      image: '/images/hero-cake.png',
    },
    {
      id: 6,
      collection: 'BAKE BREAK CLASSICS',
      name: 'Chocolate Oreo Cake',
      price: '₹1,750',
      shortDesc: 'Decadent chocolate fudge cake crowned with Oreo cookies and chocolate drip.',
      fullDesc:
        'Rich chocolate sponge layered with cookies-and-cream frosting, coated in dark chocolate drip and topped with crunchy Oreo cookies.',
      image: '/images/spec-oreo.jpg',
    },
  ];

  protected readonly allCakes = computed(() =>
    this.backendCakes().length > 0 ? this.backendCakes() : this.staticCakes
  );

  protected readonly visibleCakes = computed(() => {
    const list = this.allCakes();
    return this.showAll() ? list : list.slice(0, 4);
  });

  protected readonly relatedCakes = computed(() => {
    const curr = this.selectedCake();
    return this.allCakes().filter((c) => c.id !== curr?.id);
  });

  async ngOnInit(): Promise<void> {
    const { data, error } = await supabase
      .from('productTbl')
      .select(
        'id, productname, product_description, product_category, product_photo, publish_status, product_price, product_sell_price'
      )
      .ilike('product_category', '%cake%')
      .order('id', { ascending: false });

    if (!error && data && data.length > 0) {
      const active = data
        .filter((p) => (p.publish_status || 'Active').toLowerCase() !== 'inactive')
        .map((p) => {
          const rawPrice = p.product_sell_price || p.product_price || '0';
          const desc = p.product_description || 'Handcrafted speciality cake made to order.';
          return {
            id: p.id,
            collection: (p.product_category || 'BAKE BREAK CLASSICS').toUpperCase(),
            name: p.productname,
            price: rawPrice.startsWith('₹') ? rawPrice : `₹${rawPrice}`,
            shortDesc: desc.slice(0, 140),
            fullDesc: desc,
            image: p.product_photo || '/images/spec-almond-nougatine.jpg',
          };
        });
      if (active.length > 0) {
        this.backendCakes.set(active);
      }
    }
  }

  protected openCake(cake: SpecialityCake): void {
    this.selectedCake.set(cake);
    this.expandedDesc.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected backToCollection(): void {
    this.selectedCake.set(null);
  }

  protected emailHref(cake: SpecialityCake): string {
    const subject = encodeURIComponent(`Speciality Cake Order: ${cake.name}`);
    const body = encodeURIComponent(
      `Hi Bake Break team,\n\nI would like to order "${cake.name}" (${cake.price}). Please share availability.\n`
    );
    return `mailto:hello@bakebreak.demo?subject=${subject}&body=${body}`;
  }
}
