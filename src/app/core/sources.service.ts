import { Injectable } from '@angular/core';

import { DataSource, DataSourceDetail, QueryableSource, UploadOutcome } from './source.models';

/** Everything that talks to /api/sources. */
@Injectable({ providedIn: 'root' })
export class SourcesService {
  async list(): Promise<DataSource[]> {
    const response = await fetch('/api/sources');
    if (!response.ok) throw new Error(`server returned ${response.status}`);
    const body = (await response.json()) as { sources: DataSource[] };
    return body.sources;
  }

  /** The sources a question can actually be answered from. */
  async queryable(): Promise<QueryableSource[]> {
    const response = await fetch('/api/sources/queryable');
    if (!response.ok) throw new Error(`server returned ${response.status}`);
    const body = (await response.json()) as { sources: QueryableSource[] };
    return body.sources;
  }

  async describe(name: string): Promise<DataSourceDetail> {
    const response = await fetch(`/api/sources/${encodeURIComponent(name)}`);
    if (!response.ok) throw new Error(await detail(response));
    return response.json() as Promise<DataSourceDetail>;
  }

  /** Upload one file. A refusal is an outcome, not an exception — several
   *  files are uploaded together and one bad file must not hide the rest. */
  async upload(file: File, { overwrite = false } = {}): Promise<UploadOutcome> {
    const form = new FormData();
    form.append('file', file);

    try {
      const response = await fetch(`/api/sources?overwrite=${overwrite}`, {
        method: 'POST',
        body: form,
      });
      if (response.ok) return { name: file.name, ok: true };

      const message = await detail(response);
      return { name: file.name, ok: false, error: message, conflict: message.includes('already exists') };
    } catch (error) {
      return { name: file.name, ok: false, error: (error as Error).message };
    }
  }

  async remove(name: string): Promise<void> {
    const response = await fetch(`/api/sources/${encodeURIComponent(name)}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(await detail(response));
  }
}

/** FastAPI puts the explanation in `detail`; fall back to the status code. */
async function detail(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: string };
    return body.detail ?? `server returned ${response.status}`;
  } catch {
    return `server returned ${response.status}`;
  }
}
