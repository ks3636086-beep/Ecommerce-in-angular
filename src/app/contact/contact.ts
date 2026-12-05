import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://cpnesludgctbcofcjhyr.supabase.co',
  'sb_publishable_BUKhTPuclf25tBOi1LsXTQ_JqxDClQP'
);

@Component({
  selector: 'app-contact',
  imports: [RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {
  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly subject = signal('Order Support');
  protected readonly message = signal('');
  protected readonly submitted = signal(false);
  protected readonly isSubmitting = signal(false);

  protected readonly contactCards = [
    {
      title: 'Email Support',
      value: 'support@mystore.example',
      note: 'Replies within 24 business hours'
    },
    {
      title: 'Phone & WhatsApp',
      value: '+91 98765 43210',
      note: 'Mon – Sat, 9:00 AM – 7:00 PM'
    },
    {
      title: 'Store & Office',
      value: 'Civil Lines, Gorakhpur, UP',
      note: 'Visit by appointment for bulk orders'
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
