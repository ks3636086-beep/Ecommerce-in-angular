import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  protected readonly highlights = [
    {
      title: '100% Freshly Baked',
      desc: 'Every cake, croissant, and tart is baked fresh each morning in small batches.',
    },
    {
      title: 'Pure & Real Ingredients',
      desc: 'Belgian dark chocolate, farm butter, and zero artificial preservatives.',
    },
    {
      title: 'Custom Celebration Cakes',
      desc: 'Handcrafted birthday, wedding, and party cakes tailored to your taste.',
    },
    {
      title: 'Warm Doorstep Delivery',
      desc: 'Carefully packed bakery boxes delivered fresh right to your home.',
    },
  ];

  protected readonly stats = [
    { value: '15K+', label: 'Sweet Orders Delivered' },
    { value: '40+', label: 'Daily Fresh Treats' },
    { value: '4.9/5', label: 'Guest Rating' },
    { value: '100%', label: 'Handcrafted Love' },
  ];
}
