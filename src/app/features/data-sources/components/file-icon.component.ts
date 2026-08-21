import { Component, Input } from '@angular/core';

import { SourceKind } from '../../../core/source.models';

/** A tile that says what a file is at a glance. Colour carries one
 *  distinction only — the agent can read this, or it cannot. *How* it reads a
 *  file is the badge's job, because a workbook and a PDF are not read the
 *  same way. */
@Component({
  selector: 'app-file-icon',
  standalone: true,
  template: `
    <span
      class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-2xs font-semibold uppercase"
      [class.border-accent]="queryable"
      [class.bg-accent-soft]="queryable"
      [class.text-accent]="queryable"
      [class.border-line]="!queryable"
      [class.bg-line-soft]="!queryable"
      [class.text-ink-3]="!queryable"
    >
      {{ label }}
    </span>
  `,
})
export class FileIconComponent {
  @Input({ required: true }) kind!: SourceKind;
  @Input({ required: true }) name!: string;
  @Input({ required: true }) queryable = false;

  /** The real extension, so a .md and a .json never look identical. */
  get label(): string {
    const dot = this.name.lastIndexOf('.');
    const suffix = dot > 0 ? this.name.slice(dot + 1) : '';
    return (suffix || '?').slice(0, 4);
  }
}
