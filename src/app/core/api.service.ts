import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { AgentAnswer, Health, StreamFrame } from './models';

/** Everything that talks to the AskWise backend.
 *
 *  Requests go to a relative /api path: `ng serve` proxies it to FastAPI
 *  (proxy.conf.json), and in production the built bundle is served by FastAPI
 *  itself — same origin either way, so there is no CORS to configure.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  /** One id per browser tab. The backend keeps conversation history against
   *  it, so follow-ups like "chart that" resolve against the previous plan. */
  readonly sessionId = Math.random().toString(36).slice(2);

  async health(): Promise<Health> {
    const response = await fetch('/api/health');
    if (!response.ok) throw new Error(`server returned ${response.status}`);
    return response.json() as Promise<Health>;
  }

  async resetSession(): Promise<void> {
    await fetch('/api/session/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: this.sessionId }),
    });
  }

  /** Ask a question, streaming activity events as the agent works.
   *
   *  SSE over POST, so EventSource is out — this reads the response body
   *  directly and splits on the blank-line frame separator. Unsubscribing
   *  cancels the reader, which drops the HTTP request.
   */
  ask(question: string, sources: string[] = []): Observable<StreamFrame> {
    return new Observable<StreamFrame>((subscriber) => {
      const controller = new AbortController();

      (async () => {
        try {
          const response = await fetch('/api/chat/stream', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question, session_id: this.sessionId, sources }),
            signal: controller.signal,
          });
          if (!response.ok) throw new Error(`server returned ${response.status}`);
          if (!response.body) throw new Error('server sent no body');

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const frames = buffer.split('\n\n');
            buffer = frames.pop() ?? '';
            for (const frame of frames) {
              const line = frame.split('\n').find((l) => l.startsWith('data: '));
              if (!line) continue;
              subscriber.next(JSON.parse(line.slice(6)) as StreamFrame);
            }
          }
          subscriber.complete();
        } catch (error) {
          if (controller.signal.aborted) return;   // unsubscribed, not a failure
          subscriber.error(error);
        }
      })();

      return () => controller.abort();
    });
  }

  /** The non-streaming endpoint, kept for callers that do not need activity. */
  async askOnce(question: string, sources: string[] = []): Promise<AgentAnswer> {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, session_id: this.sessionId, sources }),
    });
    if (!response.ok) throw new Error(`server returned ${response.status}`);
    return response.json() as Promise<AgentAnswer>;
  }
}
