import { Component, Input, computed, signal } from '@angular/core';

import { formatValue, isNumericColumn } from '../../../core/format';
import { ResultData } from '../../../core/models';

/** The data itself.
 *
 *  A single row of at most three columns is the answer to "how many" — shown
 *  as figures, not as a one-row table. Everything else is a table.
 */
@Component({
  selector: 'app-data-table',
  standalone: true,
  template: `
    @if (!rows().length) {
      <p class="border-l-2 border-ink-3 pl-3.5 text-ink-2">No rows matched that question.</p>
    } @else if (asFigures()) {
      <div class="flex flex-wrap gap-x-10 gap-y-5">
        @for (column of columns(); track column) {
          <div>
            <div class="text-[30px] font-[640] leading-tight tracking-[-0.02em] tnum">
              {{ cell(rows()[0], column) }}
            </div>
            <div class="mt-0.5 text-sm text-ink-2">{{ column }}</div>
          </div>
        }
      </div>
    } @else {
      <div class="thin-scroll overflow-x-auto rounded-[9px] border border-line bg-canvas">
        <table class="w-full border-collapse text-[14px]">
          <thead>
            <tr>
              @for (column of columns(); track column) {
                <th
                  class="sticky top-0 whitespace-nowrap border-b border-line bg-line-soft px-3.5 py-2.5
                         text-xs font-semibold text-ink-2"
                  [class.text-right]="numeric()[column]"
                  [class.text-left]="!numeric()[column]"
                >{{ column }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr class="last:[&>td]:border-b-0">
                @for (column of columns(); track column) {
                  <td
                    class="whitespace-nowrap border-b border-line-soft px-3.5 py-2"
                    [class.text-right]="numeric()[column]"
                    [class.tnum]="numeric()[column]"
                  >{{ cell(row, column) }}</td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class DataTableComponent {
  private readonly result = signal<ResultData | null>(null);

  @Input({ required: true }) set data(value: ResultData) {
    this.result.set(value);
  }

  readonly columns = computed(() => this.result()?.columns ?? []);
  readonly rows = computed(() => this.result()?.rows ?? []);

  readonly asFigures = computed(() => this.rows().length === 1 && this.columns().length <= 3);

  readonly numeric = computed<Record<string, boolean>>(() => {
    const rows = this.rows();
    const map: Record<string, boolean> = {};
    for (const column of this.columns()) map[column] = isNumericColumn(rows, column);
    return map;
  });

  cell(row: Record<string, unknown>, column: string): string {
    return formatValue(row[column]);
  }
}
