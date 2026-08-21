import { Injectable, WritableSignal, signal } from '@angular/core';

import { ApiService } from '../../core/api.service';
import { ActivityEvent, AgentAnswer } from '../../core/models';
import { SourceSelectionStore } from './source-selection.store';

export interface YouTurn {
  kind: 'you';
  text: string;
}

/** The inline working block: what the agent did, and how long it took. */
export interface WorkTurn {
  kind: 'work';
  steps: WritableSignal<ActivityEvent[]>;
  seconds: WritableSignal<string>;
  done: WritableSignal<boolean>;
  failed: WritableSignal<boolean>;
  open: WritableSignal<boolean>;
}

export interface AgentTurn {
  kind: 'agent';
  answer: AgentAnswer;
}

export type Turn = YouTurn | WorkTurn | AgentTurn;

/** Conversation state for the AskWise chat.
 *
 *  Held in a service rather than the component so the thread survives
 *  navigating away and back, and so the sidebar's "New chat" can clear it.
 */
@Injectable({ providedIn: 'root' })
export class ChatStore {
  readonly turns = signal<Turn[]>([]);
  readonly running = signal(false);
  /** Bumped whenever a turn is appended, so the view knows to scroll. */
  readonly revision = signal(0);

  private ticker?: ReturnType<typeof setInterval>;
  private cancel?: () => void;

  constructor(
    private readonly api: ApiService,
    private readonly selection: SourceSelectionStore,
  ) {}

  ask(question: string): void {
    if (this.running() || !question.trim()) return;

    this.append({ kind: 'you', text: question });
    this.running.set(true);

    const work = this.startWork();
    let settled = false;

    // An empty selection means "no restriction", which is how the backend
    // reads it too — the two ends never disagree about the default.
    const subscription = this.api.ask(question, this.selection.ids()).subscribe({
      next: (frame) => {
        if (frame.type === 'activity') {
          work.steps.update((steps) => [...steps, frame.event]);
          this.revision.update((n) => n + 1);
        } else if (frame.type === 'answer') {
          settled = true;
          this.finishWork(work);
          this.append({ kind: 'agent', answer: frame.answer });
        } else if (frame.type === 'error') {
          settled = true;
          this.finishWork(work);
          this.append({ kind: 'agent', answer: { status: 'error', message: frame.message } });
        }
      },
      error: (error: Error) => {
        this.finishWork(work);
        this.append({
          kind: 'agent',
          answer: { status: 'error', message: `Could not reach the agent: ${error.message}` },
        });
        this.running.set(false);
      },
      complete: () => {
        // A stream that ends without an answer frame still has to close the
        // working block, or it spins for ever.
        this.finishWork(work);
        if (!settled) {
          this.append({
            kind: 'agent',
            answer: { status: 'error', message: 'The agent closed the connection without answering.' },
          });
        }
        this.running.set(false);
      },
    });

    this.cancel = () => subscription.unsubscribe();
  }

  /** Clear the thread and the backend's memory of it. */
  async reset(): Promise<void> {
    this.cancel?.();
    this.cancel = undefined;
    clearInterval(this.ticker);
    this.ticker = undefined;
    this.turns.set([]);
    this.running.set(false);
    this.revision.update((n) => n + 1);
    await this.api.resetSession().catch(() => undefined);
  }

  private append(turn: Turn): void {
    this.turns.update((turns) => [...turns, turn]);
    this.revision.update((n) => n + 1);
  }

  private startWork(): WorkTurn {
    const startedAt = performance.now();
    const work: WorkTurn = {
      kind: 'work',
      steps: signal<ActivityEvent[]>([]),
      seconds: signal('0.0'),
      done: signal(false),
      failed: signal(false),
      open: signal(false),
    };
    this.append(work);

    clearInterval(this.ticker);
    this.ticker = setInterval(() => {
      work.seconds.set(((performance.now() - startedAt) / 1000).toFixed(1));
    }, 100);
    return work;
  }

  /** Called on the answer frame and again on completion — must be idempotent. */
  private finishWork(work: WorkTurn): void {
    if (work.done()) return;
    work.done.set(true);
    work.failed.set(work.steps().some((step) => step.state === 'failed'));
    clearInterval(this.ticker);
    this.ticker = undefined;
  }
}
