/** The wire shapes the FastAPI backend returns. Kept in one place so every
 *  component codes against the documented answer contract, not a guess. */

export type AnswerStatus = 'ok' | 'clarify' | 'refuse' | 'error';
export type ChartType = 'bar' | 'line' | 'pie';

export interface ActivityEvent {
  label: string;
  state: 'done' | 'failed';
}

/** One result — one source. Never merged with another: sources differ in
 *  period and grain. */
export interface ResultData {
  columns: string[];
  rows: Record<string, unknown>[];
  total_rows: number;
  source: string;
  notes?: string[];
  applied?: string[];
  non_additive?: string[];
  limited?: boolean;
  source_rows?: number;
}

export interface ChartSpec {
  type: ChartType;
  label: string;
  value: string;
  title?: string;
}

export interface AgentAnswer {
  status: AnswerStatus;
  message?: string;
  analysis?: string;
  data?: ResultData | null;
  results?: ResultData[];
  plan?: unknown;
  plans?: unknown[];
  chart?: ChartSpec | null;
  activity?: ActivityEvent[];
}

export interface DatabaseStatus {
  configured: boolean;
  connected: boolean;
  database: string | null;
  server_version: string | null;
  dialect: string | null;
  error: string | null;
}

export interface Health {
  status: string;
  llm_provider: string;
  llm_model: string | null;
  llm_error: string | null;
  data_dir: string;
  workbooks: string[];
  data_error: string | null;
  database: DatabaseStatus;
}

/** Frames on the SSE channel from POST /api/chat/stream. */
export type StreamFrame =
  | { type: 'activity'; event: ActivityEvent }
  | { type: 'answer'; answer: AgentAnswer }
  | { type: 'error'; message: string };
