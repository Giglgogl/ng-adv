import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-instagram-post',
  imports: [CommonModule, FormsModule],
  templateUrl: './instagram-post.component.html',
  styleUrls: ['./instagram-post.component.css'],
})
export class InstagramPostComponent {
  caption = signal('');
  imageUrl = signal('');
  tags = signal('');
  scheduled = signal(false);

  get preview() {
    return {
      caption: this.caption(),
      imageUrl: this.imageUrl(),
      tags: this.tags(),
    };
  }

  // property accessors for two-way ngModel binding
  get captionValue(): string {
    return this.caption();
  }
  set captionValue(v: string) {
    this.caption.set(v ?? '');
  }

  get imageUrlValue(): string {
    return this.imageUrl();
  }
  set imageUrlValue(v: string) {
    this.imageUrl.set(v ?? '');
  }

  get tagsValue(): string {
    return this.tags();
  }
  set tagsValue(v: string) {
    this.tags.set(v ?? '');
  }

  get scheduledValue(): boolean {
    return this.scheduled();
  }
  set scheduledValue(v: boolean) {
    this.scheduled.set(!!v);
  }

  submit() {
    // For now just log the post payload. In a real app this would call a service.
    const payload = {
      caption: this.caption(),
      imageUrl: this.imageUrl(),
      tags: this.tags()
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      scheduled: this.scheduled(),
    };

    // send payload to a backend that performs the actual Instagram (Graph API) publish
    (async () => {
      try {
        const resp = await fetch('/api/instagram/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errText = await resp.text();
          console.error('Instagram publish failed', resp.status, errText);
          alert('Failed to create Instagram post');
          return;
        }

        const envelope = await resp.json().catch(() => null);
        console.log('Instagram publish envelope', envelope);
        if (envelope && envelope.success) {
          alert('Instagram post created — publish response in console');
        } else {
          alert('Instagram server returned an error; see console for details');
        }
      } catch (err) {
        console.error('Network error publishing to Instagram', err);
        alert('Network error creating Instagram post');
      }
    })();

    console.log('Creating Instagram post', payload);
    // reset
    this.caption.set('');
    this.imageUrl.set('');
    this.tags.set('');
    this.scheduled.set(false);
  }
}
