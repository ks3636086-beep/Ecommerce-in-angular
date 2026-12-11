import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-blogs',
  templateUrl: './blogs.html',
  styleUrl: './blogs.css',
})
export class Blogs {
  protected readonly expandedId = signal<number | null>(null);

  protected readonly posts = [
    {
      id: 1,
      tag: 'Baking Secrets',
      title: 'How We Make Our Croissants Ultra Flaky Every Morning',
      date: '10 Dec 2026',
      image: '/images/bakery-croissant.jpg',
      summary: 'Three-day cold fermentation and pure cultured butter create 27 crisp golden layers.',
      full: 'At Bake Break, every batch of croissants starts with slow cold-fermented dough and French-style butter sheets folded carefully to trap air pockets for a light, crisp bite.',
    },
    {
      id: 2,
      tag: 'Celebrations',
      title: 'Choosing the Perfect Cake Size for Your Party',
      date: '08 Dec 2026',
      image: '/images/bakery-cake.jpg',
      summary: 'A quick guide to picking 500g, 1kg, or multi-tier cakes based on your guest list.',
      full: 'For 6–8 guests, a 500g cake is ideal. For 12–15 guests, choose 1kg, and for grand birthdays or anniversaries, our 1.5kg Royal Red Velvet Tier keeps everyone smiling.',
    },
    {
      id: 3,
      tag: 'Coffee & Treats',
      title: 'Best Pastry Pairings with Your Morning Latte',
      date: '05 Dec 2026',
      image: '/images/bakery-macaron.jpg',
      summary: 'Match creamy caramel lattes with strawberry macarons or dark chocolate fudge.',
      full: 'Light berry macarons balance rich espresso beautifully, while a warm butter croissant brings out the roasted caramel notes in our house latte.',
    },
  ];

  protected togglePost(id: number): void {
    this.expandedId.update((curr) => (curr === id ? null : id));
  }
}
