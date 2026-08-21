import { Component, Input, computed } from '@angular/core';

import { WorkTurn } from '../chat.store';

/** The inline working block: a one-line summary that expands into the steps
 *  the agent actually took, with the elapsed time ticking while it runs. */
@Component({
  selector: 'app-work-block',
  standalone: true,
  template: `
    <div class="pl-[42px] max-sm:pl-0">
      <button
        type="button"
        (click)="work.open.set(!work.open())"
        class="inline-flex items-center gap-2.5 py-0.5 text-left text-sm text-ink-3
               transition-colors hover:text-ink-2"
      >
        <span class="inline-block text-xs transition-transform duration-150"
              [class.rotate-90]="work.open()">›</span>

        @if (!work.done()) {
          <span class="h-[7px] w-[7px] shrink-0 rounded-full bg-accent animate-pulse7"></span>
        } @else {
          <span class="text-xs" [class.text-ok]="!work.failed()" [class.text-err]="work.failed()">
            {{ work.failed() ? '✕' : '✓' }}
          </span>
        }

        <span [class.text-ink]="!work.done()" [class.text-ink-2]="work.done()">{{ label() }}</span>

        @if (!work.done()) {
          <span class="tnum">{{ work.seconds() }}s</span>
        }
      </button>

      @if (work.open()) {
        <div class="mb-0.5 mt-2 pl-0.5">
          @for (step of work.steps(); track $index) {
            <div class="flex gap-2.5 py-0.5 text-sm"
                 [class.text-ink-2]="step.state !== 'failed'"
                 [class.text-err]="step.state === 'failed'">
              <span class="w-3 shrink-0" [class.text-ok]="step.state !== 'failed'">
                {{ step.state === 'failed' ? '✕' : '✓' }}
              </span>
              <span>{{ step.label }}</span>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class WorkBlockComponent {
  @Input({ required: true }) work!: WorkTurn;

  readonly label = computed(() => {
    const work = this.work;
    if (!work.done()) {
      const steps = work.steps();
      return steps.length ? steps[steps.length - 1].label : 'Starting…';
    }
    const count = work.steps().length;
    return count
      ? `Worked for ${work.seconds()}s · ${count} steps`
      : `Finished in ${work.seconds()}s`;
  });
}
