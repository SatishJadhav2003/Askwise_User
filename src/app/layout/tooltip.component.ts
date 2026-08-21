import { Component, inject } from '@angular/core';

import { TooltipService } from '../core/tooltip.service';

/** The single tooltip layer, positioned in viewport coordinates so it is not
 *  clipped by the scrolling thread. */
@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <div
      class="pointer-events-none fixed z-50 whitespace-nowrap rounded-[7px] bg-ink px-2.5 py-1.5
             text-xs text-canvas transition-opacity duration-100 tnum"
      [style.opacity]="tip.visible() ? 1 : 0"
      [style.left.px]="tip.x() + 14"
      [style.top.px]="tip.y() - 34"
    >
      {{ tip.text() }}
    </div>
  `,
})
export class TooltipComponent {
  readonly tip = inject(TooltipService);
}
