import { Component, Input, computed, signal } from '@angular/core';

import { Block, parseProse } from '../../../core/prose';

/** Renders the analyst's markdown-lite. Structured, never innerHTML — nothing
 *  the model writes can become markup. */
@Component({
  selector: 'app-prose',
  standalone: true,
  template: `
    @for (block of blocks(); track $index) {
      @if (block.kind === 'list') {
        <ul class="list-disc space-y-1.5 pl-[18px]">
          @for (item of block.items; track $index) {
            <li>
              @for (part of item; track $index) {
                @if (part.kind === 'strong') { <strong class="font-semibold">{{ part.text }}</strong> }
                @else if (part.kind === 'code') {
                  <code class="rounded bg-line-soft px-1 py-0.5 font-mono text-[12.5px]">{{ part.text }}</code>
                }
                @else { {{ part.text }} }
              }
            </li>
          }
        </ul>
      } @else {
        <p class="mb-2 last:mb-0">
          @for (part of block.parts; track $index) {
            @if (part.kind === 'strong') { <strong class="font-semibold">{{ part.text }}</strong> }
            @else if (part.kind === 'code') {
              <code class="rounded bg-line-soft px-1 py-0.5 font-mono text-[12.5px]">{{ part.text }}</code>
            }
            @else { {{ part.text }} }
          }
        </p>
      }
    }
  `,
})
export class ProseComponent {
  private readonly source = signal<string | null | undefined>('');
  readonly blocks = computed<Block[]>(() => parseProse(this.source()));

  @Input({ required: true }) set text(value: string | null | undefined) {
    this.source.set(value);
  }
}
