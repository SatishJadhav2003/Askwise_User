import { Component, OnInit, inject } from '@angular/core';

import { SourceRowComponent } from './components/source-row.component';
import { UploadZoneComponent } from './components/upload-zone.component';
import { SourcesStore } from './sources.store';

/** Manage the files AskWise can see.
 *
 *  The page is split by what the agent can actually do, not by file type:
 *  workbooks it can answer from, and everything else, which is stored and
 *  labelled as not yet readable. Saying otherwise would be the one thing this
 *  screen must not do.
 */
@Component({
  selector: 'app-data-sources',
  standalone: true,
  host: { class: 'block h-full' },
  imports: [SourceRowComponent, UploadZoneComponent],
  template: `
    <div class="thin-scroll h-full overflow-y-auto">
      <div class="mx-auto max-w-[880px] px-7 py-8">
        <app-upload-zone [busy]="store.uploading()" (chosen)="store.upload($event)" />

        <!-- refusals: one line each, with the reason the backend gave -->
        @for (outcome of store.outcomes(); track outcome.name) {
          <div class="mt-3 flex items-start gap-3 rounded-lg border border-err/40 bg-err/5 px-4 py-3">
            <span class="mt-0.5 text-sm text-err">✕</span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-ink">{{ outcome.name }}</p>
              <p class="text-xs text-ink-2">{{ outcome.error }}</p>
            </div>
            @if (outcome.conflict) {
              <button
                type="button"
                (click)="store.replace(outcome.name)"
                class="shrink-0 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs
                       text-ink-2 transition-colors hover:border-accent hover:text-accent"
              >Replace</button>
            }
            <button
              type="button"
              (click)="store.dismissOutcome(outcome.name)"
              title="Dismiss"
              class="shrink-0 rounded-lg px-2 py-1.5 text-xs text-ink-3 hover:text-ink"
            >✕</button>
          </div>
        }

        @if (store.error()) {
          <p class="mt-3 rounded-lg border border-err/40 bg-err/5 px-4 py-3 text-sm text-err">
            {{ store.error() }}
          </p>
        }

        @if (store.loading() && !store.sources().length) {
          <p class="mt-8 text-center text-sm text-ink-3">Loading…</p>
        } @else if (!store.sources().length) {
          <p class="mt-10 text-center text-sm text-ink-3">
            No files yet. Upload a workbook to give the agent something to read.
          </p>
        }

        @if (store.queryable().length) {
          <section class="mt-8">
            <div class="mb-2.5 flex items-baseline justify-between px-1">
              <h2 class="text-2xs font-semibold uppercase tracking-[0.08em] text-ink-3">
                Queryable by the agent
              </h2>
              <span class="text-xs text-ink-3 tnum">{{ store.queryable().length }}</span>
            </div>
            <div class="divide-y divide-line-soft overflow-hidden rounded-xl border border-line bg-canvas">
              @for (source of store.queryable(); track source.name) {
                <app-source-row [source]="source" (remove)="store.remove($event)" />
              }
            </div>
          </section>
        }

        @if (store.stored().length) {
          <section class="mt-8">
            <div class="mb-2.5 flex items-baseline justify-between px-1">
              <h2 class="text-2xs font-semibold uppercase tracking-[0.08em] text-ink-3">
                Stored — not yet readable
              </h2>
              <span class="text-xs text-ink-3 tnum">{{ store.stored().length }}</span>
            </div>
            <div class="divide-y divide-line-soft overflow-hidden rounded-xl border border-line bg-canvas">
              @for (source of store.stored(); track source.name) {
                <app-source-row [source]="source" (remove)="store.remove($event)" />
              }
            </div>
            <p class="mt-2.5 px-1 text-xs text-ink-3">
              These are kept safely, but the agent cannot answer questions from them yet —
              only Excel workbooks and the configured database are readable today.
            </p>
          </section>
        }
      </div>
    </div>
  `,
})
export class DataSourcesComponent implements OnInit {
  readonly store = inject(SourcesStore);

  ngOnInit(): void {
    void this.store.load();
  }
}
