import { Injectable, computed, inject, signal } from '@angular/core';

import { QueryableSource } from '../../core/source.models';
import { SourcesService } from '../../core/sources.service';

const STORAGE_KEY = 'askwise.selected-sources';

/** Which sources the next question may read.
 *
 *  An empty selection means every source — that is what an untouched control
 *  means, and the backend reads it the same way. The selection is remembered
 *  between visits, but is pruned against what actually exists on load: a
 *  workbook can be deleted while a stale id sits in storage.
 */
@Injectable({ providedIn: 'root' })
export class SourceSelectionStore {
  private readonly api = inject(SourcesService);

  readonly available = signal<QueryableSource[]>([]);
  readonly selected = signal<ReadonlySet<string>>(read());

  /** Nothing chosen is not "no sources" — it is "no restriction". */
  readonly usingAll = computed(() => this.selected().size === 0);

  readonly ids = computed(() => [...this.selected()]);

  readonly label = computed(() => {
    const chosen = this.selected();
    if (!chosen.size) return 'All sources';
    if (chosen.size === 1) {
      const only = this.available().find((source) => source.id === [...chosen][0]);
      return only ? only.label : '1 source';
    }
    return `${chosen.size} sources`;
  });

  async load(): Promise<void> {
    try {
      const available = await this.api.queryable();
      this.available.set(available);

      const live = new Set(available.map((source) => source.id));
      const pruned = new Set([...this.selected()].filter((id) => live.has(id)));
      if (pruned.size !== this.selected().size) this.write(pruned);
    } catch {
      this.available.set([]);
    }
  }

  toggle(id: string): void {
    const next = new Set(this.selected());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.write(next);
  }

  isSelected(id: string): boolean {
    return this.selected().has(id);
  }

  /** Clear the restriction rather than tick every box — the two are the same
   *  to the agent, and an empty set survives a source being added later. */
  useAll(): void {
    this.write(new Set());
  }

  private write(next: Set<string>): void {
    this.selected.set(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  }
}

function read(): ReadonlySet<string> {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
    return new Set(Array.isArray(stored) ? stored.filter((v): v is string => typeof v === 'string') : []);
  } catch {
    return new Set();
  }
}
