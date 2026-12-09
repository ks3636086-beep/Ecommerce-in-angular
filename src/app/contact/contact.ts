import { supabase } from '../supabase';

import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
 


@Component({
  selector: 'app-contact',
  imports: [RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {
  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly subject = signal('Custom Cake Order');
  protected readonly message = signal('');
  protected readonly submitted = signal(false);
  protected readonly isSubmitting = signal(false);

  protected readonly contactCards = [
    {
      title: 'Bakery Email',
      value: 'hello@bakebreak.demo',
      note: 'Replies within 2 business hours'
    },
    {
      title: 'Phone & WhatsApp',
      value: '+91 98765 43210',
      note: 'Mon – Sun, 8:00 AM – 10:00 PM'
    },
    {
      title: 'Visit Our Bakery',
      value: '123 Bakery Lane, Ludhiana, PB',
      note: 'Fresh batches ready every morning'
    }
  ];

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.isSubmitting()) return;
    if (this.name().trim() && this.email().trim() && this.message().trim()) {
      this.isSubmitting.set(true);
      const { error } = await supabase.from('contact_messages').insert([
        {
          name: this.name().trim(),
          email: this.email().trim(),
          subject: this.subject(),
          message: this.message().trim()
        }
      ]);
      this.isSubmitting.set(false);
      if (!error) {
        this.submitted.set(true);
        this.name.set('');
        this.email.set('');
        this.message.set('');
      } else {
        console.error('Supabase error:', error.message);
        alert('Error: ' + error.message);
      }
    }
  }
}
