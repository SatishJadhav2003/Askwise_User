import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { HealthService } from '../core/health.service';
import { LayoutService } from '../core/layout.service';
import { ThemeService } from '../core/theme.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  host: { class: 'contents' },
  imports: [CommonModule],
  template: `
    <header class="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-canvas px-4 sm:px-6">
      <!-- drawer on narrow screens, rail collapse on desktop -->
      <button
        type="button"
        (click)="layout.openDrawer()"
        title="Open menu"
        class="grid h-8 w-8 place-items-center rounded-lg text-ink-2 transition-colors
               hover:bg-line-soft hover:text-ink lg:hidden"
      >
        <svg viewBox="0 0 24 24" class="h-[18px] w-[18px] fill-none stroke-current stroke-[1.7]"
             stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>

      <button
        type="button"
        (click)="layout.toggleCollapsed()"
        [title]="layout.collapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        class="hidden h-8 w-8 place-items-center rounded-lg text-ink-2 transition-colors
               hover:bg-line-soft hover:text-ink lg:grid"
      >
        <svg viewBox="0 0 24 24" class="h-[18px] w-[18px] fill-none stroke-current stroke-[1.6]"
             stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9.5 4v16"/>
        </svg>
      </button>

      <div class="min-w-0 flex-1">
        <h1 class="truncate text-[15px] font-semibold leading-tight tracking-[-0.01em]">{{ title() }}</h1>
        <p class="truncate text-2xs text-ink-3">{{ subtitle() }}</p>
      </div>

      <!-- what is actually connected, never a hard-coded dataset -->
      <div
        class="hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 md:flex"
        [title]="sourcesTitle()"
      >
        <span class="h-[7px] w-[7px] shrink-0 rounded-full"
              [class.bg-ok]="health.online()" [class.bg-err]="!health.online()"></span>
        <span class="max-w-[220px] truncate text-xs text-ink-2">{{ health.modelLabel() }}</span>
        @if (health.sources().length) {
          <span class="text-xs text-ink-3">·</span>
          <span class="text-xs text-ink-3 tnum">{{ health.sources().length }}</span>
        }
      </div>

      <button
        type="button"
        (click)="theme.cycle()"
        [title]="'Theme: ' + theme.preference()"
        class="grid h-8 w-8 place-items-center rounded-lg text-ink-2 transition-colors
               hover:bg-line-soft hover:text-ink"
      >
        @switch (theme.preference()) {
          @case ('light') {
            <svg viewBox="0 0 24 24" class="h-[17px] w-[17px] fill-none stroke-current stroke-[1.7]"
                 stroke-linecap="round">
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
            </svg>
          }
          @case ('dark') {
            <svg viewBox="0 0 24 24" class="h-[17px] w-[17px] fill-none stroke-current stroke-[1.7]"
                 stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>
            </svg>
          }
          @default {
            <svg viewBox="0 0 24 24" class="h-[17px] w-[17px] fill-none stroke-current stroke-[1.6]"
                 stroke-linecap="round" stroke-linejoin="round">
              <rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>
            </svg>
          }
        }
      </button>
    </header>
  `,
})
export class TopbarComponent {
  readonly layout = inject(LayoutService);
  readonly theme = inject(ThemeService);
  readonly health = inject(HealthService);

  readonly title = signal('AskWise');
  readonly subtitle = signal('Ask questions about your data');

  constructor(router: Router, route: ActivatedRoute) {
    router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      let deepest = route;
      while (deepest.firstChild) deepest = deepest.firstChild;
      const data = deepest.snapshot.data;
      this.title.set((data['title'] as string) ?? 'AskWise');
      this.subtitle.set((data['subtitle'] as string) ?? '');
    });
  }

  sourcesTitle(): string {
    const sources = this.health.sources();
    return sources.length ? sources.join('  ·  ') : 'no data sources found';
  }
}
