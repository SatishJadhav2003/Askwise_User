import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';

import { SourceSelectionStore } from '../source-selection.store';

/** The composer's source control.
 *
 *  Pick one source, several, or none — none meaning every source, which is
 *  what the button says so the default is never mistaken for "nothing
 *  selected".
 */
@Component({
  selector: 'app-source-picker',
  standalone: true,
  template: `
    <div class="relative shrink-0">
      <button
        type="button"
        (click)="open.set(!open())"
        [title]="title()"
        class="flex h-[46px] items-center gap-2 rounded-2xl border border-line bg-canvas px-3.5
               text-sm transition-colors hover:border-accent
               focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        [class.border-accent]="!store.usingAll()"
        [class.text-accent]="!store.usingAll()"
        [class.text-ink-2]="store.usingAll()"
      >
        <svg viewBox="0 0 24 24" class="h-[17px] w-[17px] shrink-0 fill-none stroke-current stroke-[1.6]"
             stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7"/>
          <path d="M20 12c0 1.7-3.6 3-8 3s-8-1.3-8-3"/>
          <ellipse cx="12" cy="7" rx="8" ry="3"/>
        </svg>
        <span class="hidden max-w-[150px] truncate font-medium sm:inline">{{ store.label() }}</span>
        <svg viewBox="0 0 24 24" class="h-3.5 w-3.5 shrink-0 fill-none stroke-current stroke-[2]"
             stroke-linecap="round" stroke-linejoin="round"
             [class.rotate-180]="open()"><path d="m6 9 6 6 6-6"/></svg>
      </button>

      @if (open()) {
        <div
          class="absolute bottom-full left-0 z-30 mb-2 w-[290px] overflow-hidden rounded-xl
                 border border-line bg-canvas shadow-lg animate-rise"
        >
          <p class="border-b border-line-soft px-3.5 py-2.5 text-2xs font-semibold uppercase
                    tracking-[0.08em] text-ink-3">
            Answer from
          </p>

          <button
            type="button"
            (click)="store.useAll()"
            class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm
                   transition-colors hover:bg-line-soft"
          >
            <span class="grid h-4 w-4 shrink-0 place-items-center rounded border text-2xs"
                  [class.border-accent]="store.usingAll()"
                  [class.bg-accent]="store.usingAll()"
                  [class.text-accent-ink]="store.usingAll()"
                  [class.border-line]="!store.usingAll()">
              @if (store.usingAll()) { ✓ }
            </span>
            <span class="flex-1 font-medium">All sources</span>
          </button>

          <div class="max-h-[260px] overflow-y-auto border-t border-line-soft thin-scroll">
            @for (source of store.available(); track source.id) {
              <button
                type="button"
                (click)="store.toggle(source.id)"
                class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm
                       transition-colors hover:bg-line-soft"
              >
                <span class="grid h-4 w-4 shrink-0 place-items-center rounded border text-2xs"
                      [class.border-accent]="store.isSelected(source.id)"
                      [class.bg-accent]="store.isSelected(source.id)"
                      [class.text-accent-ink]="store.isSelected(source.id)"
                      [class.border-line]="!store.isSelected(source.id)">
                  @if (store.isSelected(source.id)) { ✓ }
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate">{{ source.label }}</span>
                  <span class="block truncate text-2xs text-ink-3">{{ source.detail }}</span>
                </span>
              </button>
            } @empty {
              <p class="px-3.5 py-4 text-center text-xs text-ink-3">No sources available.</p>
            }
          </div>

          <p class="border-t border-line-soft px-3.5 py-2.5 text-2xs text-ink-3">
            {{ store.usingAll()
                ? 'The agent decides which source fits the question.'
                : 'Only the ticked sources will be read.' }}
          </p>
        </div>
      }
    </div>
  `,
})
export class SourcePickerComponent {
  readonly store = inject(SourceSelectionStore);
  readonly open = signal(false);

  private readonly host = inject(ElementRef<HTMLElement>);

  title(): string {
    return this.store.usingAll()
      ? 'Answering from every available source'
      : 'Answering from: ' + this.store.ids().join(', ');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.open.set(false);
  }
}
