import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { LayoutService } from '../core/layout.service';
import { ChatStore } from '../features/askwise/chat.store';

interface NavItem {
  label: string;
  hint: string;
  path: string;
  icon: 'chat' | 'sources';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  host: { class: 'contents' },
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <!-- Backdrop for the narrow-screen drawer. -->
    <div
      class="fixed inset-0 z-30 bg-black/30 lg:hidden"
      [class.hidden]="!layout.drawerOpen()"
      (click)="layout.closeDrawer()"
    ></div>

    <aside
      class="fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-line bg-surface
             transition-[width,transform] duration-200 ease-out
             lg:static lg:translate-x-0"
      [style.width.px]="collapsed() ? 68 : 260"
      [class.-translate-x-full]="!layout.drawerOpen()"
      [class.translate-x-0]="layout.drawerOpen()"
    >
      <!-- brand -->
      <div class="flex h-14 items-center gap-3 px-4">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-soft">
          <svg viewBox="0 0 24 24" class="h-[17px] w-[17px] fill-none stroke-accent stroke-[1.7]"
               stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.5.4.8 1 .9 1.6l.1.6h5.2l.1-.6c.1-.6.4-1.2.9-1.6A6 6 0 0 0 12 3Z"/>
          </svg>
        </span>
        <span class="min-w-0 flex-1 overflow-hidden" [class.hidden]="collapsed()">
          <span class="block truncate text-[15px] font-semibold leading-tight tracking-[-0.01em]">AskWise</span>
          <!-- <span class="block truncate text-2xs text-ink-3">Read-only data agent</span> -->
        </span>
      </div>

      <!-- new chat -->
      <div class="px-3 pb-2 pt-1">
        <button
          type="button"
          (click)="newChat()"
          [title]="collapsed() ? 'New chat' : ''"
          class="flex w-full items-center gap-2.5 rounded-lg border border-line bg-canvas px-3 py-2
                 text-sm font-medium text-ink transition-colors hover:border-accent hover:bg-accent-soft
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          [class.justify-center]="collapsed()"
          [class.px-0]="collapsed()"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 fill-none stroke-current stroke-[1.7]"
               stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          <span [class.hidden]="collapsed()">New chat</span>
        </button>
      </div>

      <!-- nav -->
      <nav class="thin-scroll flex-1 overflow-y-auto px-3 py-2">
        <p class="px-3 pb-2 pt-2 text-2xs font-semibold uppercase tracking-[0.08em] text-ink-3"
           [class.hidden]="collapsed()">
          Workspace
        </p>

        @for (item of items; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="!bg-accent-soft !text-accent"
            (click)="layout.closeDrawer()"
            [title]="collapsed() ? item.label : ''"
            class="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-2
                   transition-colors hover:bg-line-soft hover:text-ink"
            [class.justify-center]="collapsed()"
            [class.px-0]="collapsed()"
          >
            <svg viewBox="0 0 24 24" class="h-[18px] w-[18px] shrink-0 fill-none stroke-current stroke-[1.6]"
                 stroke-linecap="round" stroke-linejoin="round">
              @if (item.icon === 'chat') {
                <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.3-.6L3 21l1.8-5A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4Z"/>
              } @else {
                <path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7"/>
                <path d="M20 12c0 1.7-3.6 3-8 3s-8-1.3-8-3"/>
                <ellipse cx="12" cy="7" rx="8" ry="3"/>
              }
            </svg>
            <span class="min-w-0 flex-1 truncate font-medium" [class.hidden]="collapsed()">{{ item.label }}</span>
          </a>
        }
      </nav>

    </aside>
  `,
})
export class SidebarComponent {
  readonly layout = inject(LayoutService);
  private readonly chat = inject(ChatStore);

  readonly items: NavItem[] = [
    { label: 'AskWise', hint: 'Ask questions about your data', path: '/askwise', icon: 'chat' },
    { label: 'Data sources', hint: 'Manage the files AskWise can see', path: '/data-sources', icon: 'sources' },
  ];

  /** On the drawer the sidebar is always full width; only the desktop rail
   *  collapses. */
  collapsed(): boolean {
    return this.layout.collapsed() && !this.layout.drawerOpen();
  }

  newChat(): void {
    void this.chat.reset();
    this.layout.closeDrawer();
  }
}
