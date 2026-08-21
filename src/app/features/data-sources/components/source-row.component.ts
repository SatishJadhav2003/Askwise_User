import { Component, EventEmitter, Input, Output, signal } from '@angular/core';

import { formatBytes, formatWhen } from '../../../core/format';
import { DataSource } from '../../../core/source.models';
import { FileIconComponent } from './file-icon.component';

/** One stored file.
 *
 *  Deleting is irreversible, so the row asks first — in place, rather than in
 *  a dialog that can be dismissed by reflex.
 */
@Component({
  selector: 'app-source-row',
  standalone: true,
  imports: [FileIconComponent],
  template: `
    <div class="flex items-center gap-3.5 px-4 py-3">
      <app-file-icon [kind]="source.kind" [name]="source.name" [queryable]="source.queryable" />

      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-ink">{{ source.name }}</p>
        <p class="truncate text-xs text-ink-3">
          {{ size() }} · changed {{ when() }}
        </p>
      </div>

      <span
        class="hidden shrink-0 rounded-full border px-2.5 py-1 text-2xs font-medium sm:inline"
        [class.border-ok]="source.queryable"
        [class.text-ok]="source.queryable"
        [class.border-line]="!source.queryable"
        [class.text-ink-3]="!source.queryable"
        [title]="source.readiness"
      >
        {{ badge() }}
      </span>

      @if (confirming()) {
        <span class="flex shrink-0 items-center gap-2">
          <span class="hidden text-xs text-ink-2 md:inline">Delete permanently?</span>
          <button
            type="button"
            (click)="confirming.set(false)"
            class="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-2
                   transition-colors hover:bg-line-soft"
          >Cancel</button>
          <button
            type="button"
            (click)="confirming.set(false); remove.emit(source.name)"
            class="rounded-lg bg-err px-2.5 py-1.5 text-xs font-medium text-white
                   transition-opacity hover:opacity-90"
          >Delete</button>
        </span>
      } @else {
        <button
          type="button"
          (click)="confirming.set(true)"
          title="Delete this file"
          class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-3
                 transition-colors hover:bg-line-soft hover:text-err"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-current stroke-[1.7]"
               stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12.5A1.5 1.5 0 0 0 8 21h8a1.5 1.5 0 0 0 1.5-1.5L18.5 7M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/>
          </svg>
        </button>
      }
    </div>
  `,
})
export class SourceRowComponent {
  @Input({ required: true }) source!: DataSource;
  @Output() readonly remove = new EventEmitter<string>();

  readonly confirming = signal(false);

  /** A workbook is computed over; a document is quoted from. Calling both
   *  "Queryable" would promise totals a PDF cannot give. */
  badge(): string {
    if (!this.source.queryable) return 'Stored only';
    return this.source.kind === 'document' ? 'Quotable' : 'Queryable';
  }

  size(): string {
    return formatBytes(this.source.size_bytes);
  }

  when(): string {
    return formatWhen(this.source.modified);
  }
}
