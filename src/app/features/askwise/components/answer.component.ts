import { Component, Input, computed, signal } from '@angular/core';

import { AgentAnswer, ResultData } from '../../../core/models';
import { PlanDetailsComponent } from './plan-details.component';
import { ProseComponent } from './prose.component';
import { ResultViewComponent } from './result-view.component';

/** One agent turn. */
@Component({
  selector: 'app-answer',
  standalone: true,
  imports: [PlanDetailsComponent, ProseComponent, ResultViewComponent],
  template: `
    <div class="flex items-start gap-3 animate-rise">
      <span class="mt-0.5 grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-accent-soft">
        <svg viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-accent stroke-[1.7]"
             stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.5.4.8 1 .9 1.6l.1.6h5.2l.1-.6c.1-.6.4-1.2.9-1.6A6 6 0 0 0 12 3Z"/>
        </svg>
      </span>

      <div class="min-w-0 flex-1 rounded-xl border border-line bg-surface px-5 py-[18px]">
        @if (hasData()) {
          <p class="mb-2.5 text-2xs font-semibold uppercase tracking-[0.08em] text-ink-3">Answer</p>

          @if (results().length > 1) {
            <!-- One block per source. Never merged: sources differ in period and grain. -->
            @for (result of results(); track $index) {
              <div class="mb-[18px] border-b border-line pb-[18px] last:mb-0 last:border-b-0 last:pb-0">
                <app-result-view [data]="result" [chartSpec]="null" />
              </div>
            }
          } @else {
            <app-result-view [data]="results()[0]" [chartSpec]="answer()!.chart" />
          }

          @if (answer()!.analysis?.trim()) {
            <div class="mt-[18px] border-t border-line pt-4">
              <p class="mb-2.5 text-2xs font-semibold uppercase tracking-[0.08em] text-ink-3">Analysis</p>
              <app-prose [text]="answer()!.analysis" />
            </div>
          }
        } @else if (answer()!.status === 'ok') {
          <p class="mb-2.5 text-2xs font-semibold uppercase tracking-[0.08em] text-ink-3">Available data</p>
          <app-prose [text]="answer()!.message" />
        } @else {
          <div
            class="border-l-2 pl-3.5 text-ink-2"
            [class.border-err]="answer()!.status === 'error'"
            [class.border-ink-3]="answer()!.status !== 'error'"
          >
            <app-prose [text]="answer()!.message" />
          </div>
        }

        <app-plan-details [plans]="plans()" [results]="results()" />
      </div>
    </div>
  `,
})
export class AnswerComponent {
  readonly answer = signal<AgentAnswer | null>(null);

  @Input({ required: true }) set value(answer: AgentAnswer) {
    this.answer.set(answer);
  }

  readonly results = computed<ResultData[]>(() => {
    const answer = this.answer();
    if (!answer) return [];
    if (answer.results?.length) return answer.results;
    return answer.data ? [answer.data] : [];
  });

  readonly plans = computed<unknown[]>(() => {
    const answer = this.answer();
    if (!answer) return [];
    if (answer.plans?.length) return answer.plans;
    return answer.plan ? [answer.plan] : [];
  });

  readonly hasData = computed(() => this.answer()?.status === 'ok' && this.results().length > 0);
}
