import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrderService } from '../order.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private readonly orderService = inject(OrderService);

  protected readonly currentCustomer = this.orderService.currentCustomer;
  protected readonly currentUser = this.orderService.currentUser;
  protected readonly myOrders = this.orderService.orders;
  protected readonly nameInput = signal('');
  protected readonly errorMsg = signal('');
  protected readonly loading = signal(false);

  async ngOnInit(): Promise<void> {
    const cust = this.currentCustomer();
    if (cust) {
      await this.refreshOrders(cust.id);
    }
  }

  protected async onLogin(event: Event): Promise<void> {
    event.preventDefault();
    const clean = this.nameInput().trim();
    if (!clean) {
      this.errorMsg.set('Please enter your name to login.');
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');
    try {
      const cust = await this.orderService.loginOrCreateCustomer(clean);
      this.nameInput.set('');
      await this.refreshOrders(cust.id);
    } catch (err: unknown) {
      this.errorMsg.set(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      this.loading.set(false);
    }
  }

  protected async refreshOrders(customerId: number): Promise<void> {
    const err = await this.orderService.loadCustomerOrders(customerId);
    if (err) {
      this.errorMsg.set(err);
    }
  }

  protected onLogout(): void {
    this.orderService.logout();
    this.errorMsg.set('');
  }
}
