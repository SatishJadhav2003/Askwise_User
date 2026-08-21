import { Injectable, computed, signal } from '@angular/core';

import { ApiService } from './api.service';
import { Health } from './models';

/** The live picture of the backend: which model is wired up, which sources
 *  are readable. Loaded once and shared — the topbar chip and the welcome
 *  cards must not disagree, and must never hard-code a dataset.
 */
@Injectable({ providedIn: 'root' })
export class HealthService {
  readonly health = signal<Health | null>(null);
  readonly unreachable = signal(false);

  /** Green only when a model is configured and the data directory opened. */
  readonly online = computed(() => {
    const health = this.health();
    return !!health && !health.llm_error && !health.data_error;
  });

  readonly modelLabel = computed(() => {
    if (this.unreachable()) return 'server unreachable';
    const health = this.health();
    if (!health) return 'connecting…';
    return health.llm_error ? 'model not configured' : `${health.llm_provider} · ${health.llm_model}`;
  });

  /** Every readable source, workbooks then the database. */
  readonly sources = computed(() => {
    const health = this.health();
    if (!health) return [];
    const sources = [...health.workbooks];
    const database = health.database;
    if (database?.configured) {
      sources.push(database.connected ? `${database.database} (SQL)` : 'database unreachable');
    }
    return sources;
  });

  constructor(private readonly api: ApiService) {}

  async load(): Promise<void> {
    try {
      this.health.set(await this.api.health());
      this.unreachable.set(false);
    } catch {
      this.health.set(null);
      this.unreachable.set(true);
    }
  }
}
