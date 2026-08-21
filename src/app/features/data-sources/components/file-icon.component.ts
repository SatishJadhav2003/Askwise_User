import { Component, Input } from '@angular/core';

import { SourceKind } from '../../../core/source.models';

/** A tile that says what a file is at a glance. Colour carries the same
 *  distinction the badge spells out: readable now, or stored for later. */
@Component({
  selector: 'app-file-icon',
  standalone: true,
  template: `
    <span
      class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-2xs font-semibold uppercase"
      [class.border-accent]="kind === 'excel'"
      [class.bg-accent-soft]="kind === 'excel'"
      [class.text-accent]="kind === 'excel'"
      [class.border-line]="kind !== 'excel'"
      [class.bg-line-soft]="kind !== 'excel'"
      [class.text-ink-3]="kind !== 'excel'"
    >
      {{ label }}
    </span>
  `,
})
export class FileIconComponent {
  @Input({ required: true }) kind!: SourceKind;
  @Input({ required: true }) name!: string;

  /** The real extension, so a .md and a .json never look identical. */
  get label(): string {
    const dot = this.name.lastIndexOf('.');
    const suffix = dot > 0 ? this.name.slice(dot + 1) : '';
    return (suffix || '?').slice(0, 4);
  }
}
