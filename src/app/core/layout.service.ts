import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'askwise.sidebar';

/** Chrome state shared by the shell: the sidebar's collapsed rail on desktop,
 *  and its drawer on narrow screens. */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly collapsed = signal(localStorage.getItem(STORAGE_KEY) === 'collapsed');
  readonly drawerOpen = signal(false);

  toggleCollapsed(): void {
    this.collapsed.update((collapsed) => !collapsed);
    localStorage.setItem(STORAGE_KEY, this.collapsed() ? 'collapsed' : 'expanded');
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }
}
