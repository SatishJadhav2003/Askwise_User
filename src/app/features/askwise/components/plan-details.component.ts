import { Component, Input, computed, signal } from '@angular/core';

import { ResultData } from '../../../core/models';

interface PlanBlock {
  source: string | null;
  applied: string[];
  json: string;
}

/** "Query that ran".
 *
 *  Nothing is hidden: every answer can show what was filtered, grouped,
 *  joined and limited, and the plan that produced it.
 */
@Component({
  selector: 'app-plan-details',
  standalone: true,
  template: `
    @if (blocks().length) {
      <details class="group mt-3.5">
        <summary
          class="inline-flex cursor-pointer list-none items-center gap-1.5 text-xs text-ink-3
                 transition-colors hover:text-ink-2 [&::-webkit-details-marker]:hidden"
        >
          <span class="inline-block transition-transform duration-150 group-open:rotate-90">›</span>
          {{ summary() }}
        </summary>

        @for (block of blocks(); track $index) {
          @if (block.source) {
            <p class="mt-2.5 text-xs text-ink-3">{{ block.source }}</p>
          }
          @if (block.applied.length) {
            <ul class="mt-2.5 list-disc pl-[18px] text-sm text-ink-2">
              @for (step of block.applied; track $index) {
                <li class="mb-0.5">{{ step }}</li>
              }
            </ul>
          }
          <pre class="thin-scroll mt-2.5 overflow-x-auto rounded-lg border border-line bg-canvas p-3
                      font-mono text-xs leading-[1.5] text-ink-2">{{ block.json }}</pre>
        }
      </details>
    }
  `,
})
export class PlanDetailsComponent {
  private readonly planList = signal<unknown[]>([]);
  private readonly resultList = signal<ResultData[]>([]);

  @Input({ required: true }) set plans(value: unknown[]) {
    this.planList.set(value ?? []);
  }

  @Input({ required: true }) set results(value: ResultData[]) {
    this.resultList.set(value ?? []);
  }

  readonly summary = computed(() =>
    this.planList().length > 1 ? `${this.planList().length} queries that ran` : 'Query that ran',
  );

  readonly blocks = computed<PlanBlock[]>(() =>
    this.planList().map((plan, index) => {
      const result = this.resultList()[index];
      return {
        source: result?.source ?? null,
        applied: result?.applied ?? [],
        json: JSON.stringify(plan, null, 2),
      };
    }),
  );
}
