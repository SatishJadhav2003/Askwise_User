/** The wire shapes of /api/sources. Kept apart from the chat contract so the
 *  two surfaces can change independently. */

export type SourceKind = 'excel' | 'tabular' | 'text' | 'document' | 'other';

export interface DataSource {
  name: string;
  kind: SourceKind;
  /** Whether the agent can actually answer from this file today. */
  queryable: boolean;
  /** One line, written by the backend, shown verbatim. */
  readiness: string;
  size_bytes: number;
  modified: string;
  location: string;
}

/** The detail view adds sheets for a workbook. */
export interface DataSourceDetail extends DataSource {
  sheets?: string[];
  error?: string | null;
}

export interface UploadOutcome {
  name: string;
  ok: boolean;
  error?: string;
  /** Set when the name is already taken, so the UI can offer to replace. */
  conflict?: boolean;
}

/** A source a question can be pointed at, from GET /api/sources/queryable.
 *  Workbooks and the database — not the files that are merely stored. */
export interface QueryableSource {
  id: string;
  label: string;
  kind: 'excel' | 'document' | 'sql';
  detail: string;
}
