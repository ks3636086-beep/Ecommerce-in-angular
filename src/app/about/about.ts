import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  protected readonly showFullStory = signal(false);
  protected readonly featuredPage = signal(0);
  protected readonly heroSlide = signal(0);

  protected readonly heroSlides = [
    {
      title: 'The Perfect Baked Cake Everyday!',
      desc: 'Freshly baked breads, celebration cakes, and flaky croissants made with love every morning using real butter and Belgian cocoa.',
    },
    {
      title: 'Handcrafted Pastries & Warm Coffee!',
      desc: 'Start your morning break with golden butter croissants, berry tarts, and freshly brewed caramel lattes.',
    },
    {
      title: 'Custom Cakes for Every Celebration!',
      desc: 'From rich chocolate truffle to red velvet, every cake is made to order for your sweetest moments.',
    },
  ];

  protected readonly storeCategories = [
    { name: 'Cakes', image: '/images/menu-redvelvet.png' },
    { name: 'Pastries', image: '/images/menu-tart.png' },
    { name: 'Cookies', image: '/images/menu-cookies.png' },
    { name: 'Coffee', image: '/images/menu-latte.png' },
  ];

  protected readonly allFeatured = [
    { name: 'Red Velvet Cake', price: '₹799', image: '/images/menu-redvelvet.png' },
    { name: 'Butterscotch Cake', price: '₹749', image: '/images/menu-butterscotch.png' },
    { name: 'Almond Nougatine', price: '₹899', image: '/images/spec-almond-nougatine.jpg' },
    { name: 'Butter Croissant', price: '₹149', image: '/images/hero-croissant.png' },
    { name: 'Blueberry Tart', price: '₹199', image: '/images/menu-tart.png' },
    { name: 'Chocolate Truffle', price: '₹799', image: '/images/hero-cake.png' },
    { name: 'Choco Chip Cookies', price: '₹129', image: '/images/menu-cookies.png' },
    { name: 'Caramel Latte', price: '₹179', image: '/images/menu-latte.png' },
    { name: 'After Nine Cake', price: '₹849', image: '/images/spec-after-nine.jpg' },
    { name: 'Cappuccino Mousse', price: '₹829', image: '/images/spec-cappuccino.jpg' },
    { name: 'Chocolate Oreo Cake', price: '₹879', image: '/images/spec-oreo.jpg' },
    { name: 'Strawberry Macaron', price: '₹139', image: '/images/menu-macaron.png' },
  ];

  protected readonly visibleFeatured = computed(() => {
    const start = this.featuredPage() * 8;
    return this.allFeatured.slice(start, start + 8);
  });

  protected setFeaturedPage(page: number): void {
    this.featuredPage.set(page);
  }
}
