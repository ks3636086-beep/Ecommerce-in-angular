import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class About {
  protected readonly highlights = [
    {
      title: '100% Genuine Products',
      desc: 'Direct sourcing from trusted brands and verified suppliers.'
    },
    {
      title: 'Fast & Safe Delivery',
      desc: 'Quick dispatch with secure packaging right to your doorstep.'
    },
    {
      title: 'Easy 7-Day Returns',
      desc: 'Hassle-free replacement and refund support on every order.'
    },
    {
      title: '24/7 Customer Support',
      desc: 'Dedicated team ready to help before and after your purchase.'
    }
  ];

  protected readonly stats = [
    { value: '10K+', label: 'Happy Customers' },
    { value: '500+', label: 'Quality Products' },
    { value: '4.8/5', label: 'Average Rating' },
    { value: '99%', label: 'On-Time Delivery' }
  ];
}
