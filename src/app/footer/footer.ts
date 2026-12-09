import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly year = 2026;
  protected readonly email = signal('');
  protected readonly subscribed = signal(false);

  protected onNewsletterSubmit(event: Event): void {
    event.preventDefault();
    if (this.email().trim()) {
      this.subscribed.set(true);
      this.email.set('');
    }
  }

  protected scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
