import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://cpnesludgctbcofcjhyr.supabase.co',
  'sb_publishable_BUKhTPuclf25tBOi1LsXTQ_JqxDClQP'
);

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './Login.html',
  styleUrl: './Login.css',
})
export class AdminLogin {
  private readonly router = inject(Router);

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly rememberMe = signal(false);
  protected readonly statusMsg = signal('');
  protected readonly isLoggingIn = signal(false);

  protected async onLogin(event: Event): Promise<void> {
    event.preventDefault();
    if (this.isLoggingIn()) return;

    const cleanEmail = this.email().trim();
    const cleanPassword = this.password().trim();

    if (!cleanEmail || !cleanPassword) {
      this.statusMsg.set('Please enter both email and password.');
      return;
    }

    this.isLoggingIn.set(true);
    this.statusMsg.set('');

    const { data, error } = await supabase
      .from('adminlogin')
      .select('id, name, email')
      .eq('email', cleanEmail)
      .eq('password', cleanPassword)
      .maybeSingle();

    this.isLoggingIn.set(false);

    if (error) {
      this.statusMsg.set('Login error: ' + error.message);
      return;
    }

    if (!data) {
      this.statusMsg.set('Invalid email or password.');
      return;
    }

    if (this.rememberMe()) {
      localStorage.setItem('admin_user', JSON.stringify(data));
    } else {
      sessionStorage.setItem('admin_user', JSON.stringify(data));
    }

    this.statusMsg.set('Login successful!');
    await this.router.navigate(['/admin']);
  }
}
