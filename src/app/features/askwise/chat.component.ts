import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  afterRender,
  computed,
  effect,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { HealthService } from '../../core/health.service';
import { AnswerComponent } from './components/answer.component';
import { SourcePickerComponent } from './components/source-picker.component';
import { WorkBlockComponent } from './components/work-block.component';
import { ChatStore } from './chat.store';
import { SourceSelectionStore } from './source-selection.store';

interface WelcomeCard {
  title: string;
  hint: string;
  question: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  host: { class: 'block h-full' },
  imports: [CommonModule, FormsModule, AnswerComponent, SourcePickerComponent, WorkBlockComponent],
  template: `
    <div class="flex h-full min-h-0 flex-col">
      <!-- thread -->
      <div #thread class="thin-scroll flex-1 overflow-y-auto">
        @if (!store.turns().length) {
          <div class="flex min-h-full flex-col items-center justify-center px-7 py-10">
            <h1 class="mb-2.5 text-[44px] font-bold leading-tight tracking-[-0.03em]">AskWise</h1>
            <p class="mb-[34px] text-[17px] text-ink-2">How can I help you today?</p>

            <div class="grid w-full max-w-[700px] grid-cols-1 gap-3.5 sm:grid-cols-2">
              @for (card of cards(); track card.title) {
                <button
                  type="button"
                  (click)="askCard(card)"
                  class="rounded-xl border border-line bg-canvas px-5 py-[18px] text-center
                         transition-colors duration-150 hover:border-accent hover:bg-accent-soft
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                >
                  <span class="block text-[15px] font-semibold">{{ card.title }}</span>
                  <span class="mt-1 block text-[14px] text-ink-3">{{ card.hint }}</span>
                </button>
              }
            </div>

            <div class="mt-[30px] flex max-w-[640px] flex-wrap items-center justify-center gap-x-2 gap-y-1
                        text-center text-[12.5px] text-ink-3">
              <span class="h-[7px] w-[7px] shrink-0 rounded-full"
                    [class.bg-ok]="health.online()" [class.bg-err]="!health.online()"></span>
              <span>{{ health.modelLabel() }}</span>
              <span>{{ sourcesLine() }}</span>
            </div>
          </div>
        } @else {
          <div class="mx-auto max-w-thread px-7 pb-2 pt-[34px]">
            <div class="flex flex-col gap-[22px]">
              @for (turn of store.turns(); track $index) {
                @switch (turn.kind) {
                  @case ('you') {
                    <div class="flex justify-end">
                      <p class="max-w-[76%] rounded-[18px] bg-accent px-[18px] py-2.5 font-medium text-accent-ink">
                        {{ turn.text }}
                      </p>
                    </div>
                  }
                  @case ('work') {
                    <app-work-block [work]="turn" />
                  }
                  @case ('agent') {
                    <app-answer [value]="turn.answer" />
                  }
                }
              }
            </div>
          </div>
        }
      </div>

      <!-- composer -->
      <div class="shrink-0 px-7 pb-6 pt-4">
        <form class="mx-auto flex max-w-thread items-center gap-2.5" (ngSubmit)="submit()">
          <app-source-picker />

          <label
            class="flex flex-1 items-center gap-2.5 rounded-2xl border border-line bg-canvas px-4 py-1
                   transition-colors duration-150 focus-within:border-accent"
          >
            <input
              #box
              type="text"
              name="question"
              [(ngModel)]="question"
              autocomplete="off"
              placeholder="Ask a question about your data…"
              class="flex-1 border-none bg-transparent py-3 text-ink outline-none placeholder:text-ink-3"
            />
            <span class="hidden whitespace-nowrap text-sm text-ink-3 sm:inline">Enter to send</span>
          </label>

          <button
            type="submit"
            [disabled]="!canSend()"
            class="inline-flex items-center gap-2 rounded-2xl bg-accent px-[22px] py-3 font-[550]
                   text-accent-ink transition-colors
                   disabled:cursor-default disabled:bg-line disabled:text-ink-3"
          >
            <svg viewBox="0 0 16 16" class="h-[15px] w-[15px]">
              <path d="M15.5.5 7 9M15.5.5l-5.3 15-3-6.7L.5 5.8 15.5.5Z" fill="none"
                    stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
            </svg>
            <span class="max-sm:hidden">Send</span>
          </button>
        </form>
      </div>
    </div>
  `,
})
export class ChatComponent implements OnInit {
  readonly store = inject(ChatStore);
  readonly health = inject(HealthService);
  readonly selection = inject(SourceSelectionStore);

  @ViewChild('thread') threadRef?: ElementRef<HTMLElement>;
  @ViewChild('box') boxRef?: ElementRef<HTMLInputElement>;

  question = '';

  /** What the next render should do about scrolling, and how many turns the
   *  last one drew. Plain fields: they drive an effect, they are not state the
   *  template reads. */
  private pending: 'always' | 'if-following' | null = null;
  private renderedTurns = 0;

  constructor() {
    // Scrolling is decided here and performed after the render that follows.
    // A microtask is too early: the new turn is not in the DOM yet, so
    // scrollHeight is still the old height and the thread stops short of the
    // answer that just arrived.
    effect(() => {
      const turns = this.store.turns().length;
      this.store.revision();   // activity steps land without changing the count

      if (turns !== this.renderedTurns) {
        this.renderedTurns = turns;
        this.pending = 'always';        // a new question or answer: follow it
      } else if (this.pending !== 'always') {
        this.pending = 'if-following';  // a working step: only if not reading back
      }
    });

    afterRender(() => this.applyPendingScroll());
  }

  ngOnInit(): void {
    void this.health.load();
    void this.selection.load();
  }

  /** Derived from whatever is loaded — never hard-coded to a dataset. */
  readonly cards = computed<WelcomeCard[]>(() => {
    const health = this.health.health();
    const cards: WelcomeCard[] = [
      { title: 'What information is available?', hint: 'across every source',
        question: 'What information is available?' },
    ];
    if (!health) return cards;

    const database = health.database;
    const connected = !!database?.configured && database.connected;
    if (connected) {
      cards.push({
        title: `Summarise ${database.database}`,
        hint: 'what the database holds',
        question: 'What tables are in the database and what do they contain?',
      });
    }
    for (const file of health.workbooks.slice(0, connected ? 2 : 3)) {
      cards.push({
        title: `Summarise ${file.replace(/\.(xlsx|xlsm|xls)$/i, '')}`,
        hint: 'key figures at a glance',
        question: `Summarise the data in ${file}`,
      });
    }
    return cards;
  });

  sourcesLine(): string {
    const sources = this.health.sources();
    return sources.length ? '· ' + sources.join(' · ') : '· no data sources found';
  }

  canSend(): boolean {
    return !!this.question.trim() && !this.store.running();
  }

  askCard(card: WelcomeCard): void {
    this.question = card.question;
    this.submit();
  }

  submit(): void {
    if (!this.canSend()) return;
    this.store.ask(this.question.trim());
    this.question = '';
    this.boxRef?.nativeElement.focus();
  }

  /** Run once per render, so the height it reads is the height on screen. */
  private applyPendingScroll(): void {
    if (!this.pending) return;

    const thread = this.threadRef?.nativeElement;
    if (!thread) return;

    // Leave the reader where they are if they scrolled up mid-answer — but
    // never for a new turn, which they asked for and should see.
    if (this.pending === 'if-following' && !this.isFollowing(thread)) {
      this.pending = null;
      return;
    }

    this.pending = null;
    thread.scrollTop = thread.scrollHeight;
  }

  private isFollowing(thread: HTMLElement): boolean {
    return thread.scrollHeight - thread.scrollTop - thread.clientHeight < 120;
  }
}
