import { Component, Input, computed, inject, signal } from '@angular/core';

import { formatValue } from '../../../core/format';
import { ChartSpec, ChartType, ResultData } from '../../../core/models';
import { TooltipService } from '../../../core/tooltip.service';

interface Point {
  label: string;
  value: number;
}

interface BarMark extends Point {
  width: number;
  tip: string;
}

interface LineMark extends Point {
  x: number;
  y: number;
  tip: string;
  showLabel: boolean;
}

interface SliceMark extends Point {
  d: string;
  colour: string;
  share: string;
  tip: string;
}

const RAMP = ['--viz-1', '--viz-2', '--viz-3', '--viz-4', '--viz-5'];

/** Charts, drawn from the same rows the table shows.
 *
 *  A chart can therefore never display a number the table does not contain.
 *  Bars stay zero-based — the axis is never truncated to exaggerate a
 *  difference — and the value rides the end of its own bar rather than sitting
 *  in a distant column, where close values read as a stack of loose digits.
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  template: `
    @if (points().length >= 2) {
      <div class="my-1 mb-[18px]">
        @if (spec()?.title) {
          <p class="mb-3 text-sm font-[550] text-ink-2">{{ spec()!.title }}</p>
        }

        @switch (resolvedType()) {
          @case ('bar') {
            <div class="grid grid-cols-[minmax(0,150px)_1fr] items-center gap-x-3.5 gap-y-[11px]">
              @for (bar of bars(); track $index) {
                <div class="truncate text-right text-sm text-ink-2" [title]="bar.label">{{ bar.label }}</div>
                <div class="flex min-w-0 items-center gap-2.5">
                  <div
                    class="h-3.5 shrink-0 rounded-r transition-[filter] duration-100 hover:brightness-110"
                    style="background: var(--viz-hue); min-width: 3px"
                    [style.width.%]="bar.width"
                    (mousemove)="tip.show($event, bar.tip)"
                    (mouseleave)="tip.hide()"
                  ></div>
                  <span class="whitespace-nowrap text-[12.5px] text-ink-2 tnum">{{ format(bar.value) }}</span>
                </div>
              }
            </div>
          }

          @case ('line') {
            <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img"
                 class="block h-auto w-full overflow-visible">
              @for (y of gridlines(); track $index) {
                <line [attr.x1]="L" [attr.x2]="W - R" [attr.y1]="y" [attr.y2]="y"
                      style="stroke: var(--viz-grid)" stroke-width="1"/>
              }
              <line [attr.x1]="L" [attr.x2]="W - R" [attr.y1]="H - B" [attr.y2]="H - B"
                    style="stroke: var(--viz-axis)" stroke-width="1"/>
              <path [attr.d]="linePath()" fill="none" style="stroke: var(--viz-hue)"
                    stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
              @for (mark of lineMarks(); track $index) {
                <circle [attr.cx]="mark.x" [attr.cy]="mark.y" r="4"
                        style="fill: var(--viz-hue); stroke: var(--viz-surface)" stroke-width="2"
                        (mousemove)="tip.show($event, mark.tip)" (mouseleave)="tip.hide()"/>
              }
              @for (mark of lineMarks(); track $index) {
                @if (mark.showLabel) {
                  <text [attr.x]="mark.x" [attr.y]="H - 6" text-anchor="middle"
                        style="fill: var(--viz-muted)" font-size="11">{{ mark.label }}</text>
                }
              }
            </svg>
          }

          @case ('pie') {
            <svg viewBox="0 0 192 192" role="img" class="mx-auto block h-auto w-full max-w-[220px]">
              @for (slice of slices(); track $index) {
                <path [attr.d]="slice.d" [attr.fill]="slice.colour"
                      style="stroke: var(--viz-surface)" stroke-width="2"
                      class="transition-opacity duration-100 hover:opacity-80"
                      (mousemove)="tip.show($event, slice.tip)" (mouseleave)="tip.hide()"/>
              }
            </svg>
            <div class="mt-3 flex flex-wrap gap-x-[18px] gap-y-1.5 text-[12.5px] text-ink-2">
              @for (slice of slices(); track $index) {
                <span class="flex items-center gap-[7px]">
                  <span class="h-2.5 w-2.5 shrink-0 rounded-sm" [style.background]="slice.colour"></span>
                  {{ slice.label }}
                  <span class="text-ink-3 tnum">{{ format(slice.value) }} · {{ slice.share }}%</span>
                </span>
              }
            </div>
          }
        }
      </div>
    }
  `,
})
export class ChartComponent {
  readonly tip = inject(TooltipService);

  readonly W = 620;
  readonly H = 200;
  readonly L = 8;
  readonly R = 8;
  readonly T = 12;
  readonly B = 26;

  readonly spec = signal<ChartSpec | null>(null);
  private readonly result = signal<ResultData | null>(null);

  @Input({ required: true }) set chart(value: ChartSpec | null | undefined) {
    this.spec.set(value ?? null);
  }

  @Input({ required: true }) set data(value: ResultData) {
    this.result.set(value);
  }

  readonly points = computed<Point[]>(() => {
    const spec = this.spec();
    const data = this.result();
    if (!spec || !data) return [];
    return data.rows
      .filter((row) => typeof row[spec.value] === 'number')
      .map((row) => ({ label: String(row[spec.label] ?? ''), value: row[spec.value] as number }));
  });

  /** Slices only work when the parts are positive and few; fall back to bars. */
  readonly resolvedType = computed<ChartType>(() => {
    const type = this.spec()?.type ?? 'bar';
    if (type !== 'pie') return type;
    const points = this.points();
    const pieOk = points.length <= 5 && points.every((point) => point.value > 0);
    return pieOk ? 'pie' : 'bar';
  });

  readonly bars = computed<BarMark[]>(() => {
    const points = this.points();
    const max = Math.max(...points.map((point) => Math.abs(point.value)), 0) || 1;
    // The longest bar reaches 72%, leaving room for its label beside it.
    return points.map((point) => ({
      ...point,
      width: (Math.abs(point.value) / max) * 72,
      tip: `${point.label}: ${formatValue(point.value)}`,
    }));
  });

  private readonly bounds = computed(() => {
    const values = this.points().map((point) => point.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const span = max - min || Math.abs(max) || 1;
    const top = max + span * 0.12;
    const bottom = min - span * 0.12 >= 0 ? 0 : min - (max - min) * 0.12;
    return { top, bottom };
  });

  readonly lineMarks = computed<LineMark[]>(() => {
    const points = this.points();
    const { top, bottom } = this.bounds();
    const every = Math.ceil(points.length / 8);
    const step = (this.W - this.L - this.R) / (points.length - 1 || 1);

    return points.map((point, index) => ({
      ...point,
      x: +(this.L + index * step).toFixed(1),
      y: +(this.T + ((top - point.value) / (top - bottom || 1)) * (this.H - this.T - this.B)).toFixed(1),
      tip: `${point.label}: ${formatValue(point.value)}`,
      // Label every point when they fit, otherwise thin them out.
      showLabel: index % every === 0 || index === points.length - 1,
    }));
  });

  readonly linePath = computed(() =>
    this.lineMarks().map((mark, index) => `${index ? 'L' : 'M'}${mark.x},${mark.y}`).join(' '),
  );

  readonly gridlines = computed(() =>
    [0, 0.5, 1].map((fraction) => this.T + fraction * (this.H - this.T - this.B)),
  );

  readonly slices = computed<SliceMark[]>(() => {
    const points = this.points();
    const total = points.reduce((sum, point) => sum + point.value, 0);
    if (!total) return [];

    const ordered = [...points].sort((a, b) => b.value - a.value);   // ramp reads by size
    const [radius, hole, centre] = [84, 48, 96];
    let angle = -Math.PI / 2;

    return ordered.map((point, index) => {
      const sweep = (point.value / total) * Math.PI * 2;
      const x1 = centre + radius * Math.cos(angle);
      const y1 = centre + radius * Math.sin(angle);
      const x2 = centre + radius * Math.cos(angle + sweep);
      const y2 = centre + radius * Math.sin(angle + sweep);
      const ix1 = centre + hole * Math.cos(angle + sweep);
      const iy1 = centre + hole * Math.sin(angle + sweep);
      const ix2 = centre + hole * Math.cos(angle);
      const iy2 = centre + hole * Math.sin(angle);
      const large = sweep > Math.PI ? 1 : 0;
      angle += sweep;

      const share = ((point.value / total) * 100).toFixed(1);
      return {
        ...point,
        colour: `var(${RAMP[index % RAMP.length]})`,
        share,
        tip: `${point.label}: ${formatValue(point.value)} (${share}%)`,
        d:
          `M${x1.toFixed(1)},${y1.toFixed(1)} A${radius},${radius} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} ` +
          `L${ix1.toFixed(1)},${iy1.toFixed(1)} A${hole},${hole} 0 ${large} 0 ${ix2.toFixed(1)},${iy2.toFixed(1)} Z`,
      };
    });
  });

  format(value: number): string {
    return formatValue(value);
  }
}
