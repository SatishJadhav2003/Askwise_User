import { Injectable, signal } from '@angular/core';

/** One tooltip layer for every chart mark on the page.
 *
 *  Charts call show()/hide(); the shell renders a single fixed element. A
 *  per-chart tooltip would fight the thread's own scroll container.
 */
@Injectable({ providedIn: 'root' })
export class TooltipService {
  readonly text = signal('');
  readonly visible = signal(false);
  readonly x = signal(0);
  readonly y = signal(0);

  show(event: MouseEvent, text: string): void {
    this.text.set(text);
    this.x.set(event.clientX);
    this.y.set(event.clientY);
    this.visible.set(true);
  }

  hide(): void {
    this.visible.set(false);
  }
}
