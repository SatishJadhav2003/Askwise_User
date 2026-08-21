import { Component, Input, computed, signal } from '@angular/core';

import { formatCount } from '../../../core/format';
import { ChartSpec, ResultData } from '../../../core/models';
import { ChartComponent } from './chart.component';
import { DataTableComponent } from './data-table.component';

/** One source's result: its chart, its data, and the line that says where the
 *  figures came from and what was left out. */
@Component({
  selector: 'app-result-view',
  standalone: true,
  imports: [ChartComponent, DataTableComponent],
  template: `
    @if (chart()) {
      <app-chart [chart]="chart()" [data]="result()!" />
    }
    <app-data-table [data]="result()!" />
    <p class="mt-2.5 text-xs text-ink-3">{{ foot() }}</p>
  `,
})
export class ResultViewComponent {
  readonly result = signal<ResultData | null>(null);
  readonly chart = signal<ChartSpec | null>(null);

  @Input({ required: true }) set data(value: ResultData) {
    this.result.set(value);
  }

  @Input() set chartSpec(value: ChartSpec | null | undefined) {
    this.chart.set(value ?? null);
  }

  readonly foot = computed(() => {
    const result = this.result();
    if (!result) return '';
    return [result.source, `${formatCount(result.total_rows)} rows`, ...(result.notes ?? [])].join('  ·  ');
  });
}
