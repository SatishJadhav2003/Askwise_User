import { Injectable, computed, inject, signal } from '@angular/core';

import { HealthService } from '../../core/health.service';
import { DataSource, UploadOutcome } from '../../core/source.models';
import { SourcesService } from '../../core/sources.service';

/** State for the Data sources page: what is stored, and what the last upload
 *  or deletion did. Held in a service so the page can be left and returned to
 *  without refetching on every keystroke. */
@Injectable({ providedIn: 'root' })
export class SourcesStore {
  private readonly api = inject(SourcesService);
  private readonly health = inject(HealthService);

  readonly sources = signal<DataSource[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly uploading = signal(false);
  /** Refusals from the last upload, kept until the next one. */
  readonly outcomes = signal<UploadOutcome[]>([]);

  /** The files from the last batch, so a name clash can offer "Replace"
   *  without asking the user to find the file again. */
  private readonly lastBatch = new Map<string, File>();

  readonly queryable = computed(() => this.sources().filter((source) => source.queryable));
  readonly stored = computed(() => this.sources().filter((source) => !source.queryable));

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      this.sources.set(await this.api.list());
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.loading.set(false);
    }
  }

  /** Upload a batch. Every file is attempted, so one refusal does not stop
   *  the others; the refusals are reported together. */
  async upload(files: File[], { overwrite = false } = {}): Promise<void> {
    if (!files.length) return;
    this.uploading.set(true);
    this.outcomes.set([]);

    const outcomes: UploadOutcome[] = [];
    for (const file of files) {
      this.lastBatch.set(file.name, file);
      outcomes.push(await this.api.upload(file, { overwrite }));
    }

    this.outcomes.set(outcomes.filter((outcome) => !outcome.ok));
    this.uploading.set(false);
    await this.refresh();
  }

  /** Replace a file the user was told already exists. Overwriting is only
   *  ever reached this way — never as the default for an upload. */
  async replace(name: string): Promise<void> {
    const file = this.lastBatch.get(name);
    if (!file) return;
    this.dismissOutcome(name);
    await this.upload([file], { overwrite: true });
  }

  async remove(name: string): Promise<void> {
    try {
      await this.api.remove(name);
      await this.refresh();
    } catch (error) {
      this.error.set((error as Error).message);
    }
  }

  dismissOutcome(name: string): void {
    this.outcomes.update((outcomes) => outcomes.filter((outcome) => outcome.name !== name));
  }

  /** Adding or removing a workbook changes what the agent can answer, so the
   *  header's source count has to be refetched with the list. */
  private async refresh(): Promise<void> {
    await this.load();
    await this.health.load();
  }
}
