import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://cpnesludgctbcofcjhyr.supabase.co',
  'sb_publishable_BUKhTPuclf25tBOi1LsXTQ_JqxDClQP'
);

export interface ContactMessage {
  id: number;
  created_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

@Component({
  selector: 'app-admin',
  imports: [RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  protected readonly messages = signal<ContactMessage[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMsg = signal('');

  ngOnInit(): void {
    this.fetchMessages();
  }

  protected async fetchMessages(): Promise<void> {
    this.loading.set(true);
    this.errorMsg.set('');

    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    this.loading.set(false);

    if (error) {
      this.errorMsg.set(error.message);
      return;
    }

    this.messages.set(data ?? []);
  }
}
