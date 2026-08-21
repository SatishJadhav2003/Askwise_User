import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, signal } from '@angular/core';

/** Drop files, or pick them.
 *
 *  No extension filter on the input: any format may be stored, and the
 *  backend — not the browser — decides what it will accept. A client-side
 *  allowlist would only disagree with it.
 */
@Component({
  selector: 'app-upload-zone',
  standalone: true,
  template: `
    <div
      (dragover)="onDragOver($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onDrop($event)"
      (click)="picker.click()"
      class="cursor-pointer rounded-xl border border-dashed px-6 py-8 text-center transition-colors"
      [class.border-accent]="dragging()"
      [class.bg-accent-soft]="dragging()"
      [class.border-line]="!dragging()"
      [class.bg-surface]="!dragging()"
    >
      <input #picker type="file" multiple hidden (change)="onPick($event)" />

      @if (busy) {
        <p class="text-sm font-medium text-ink-2">Uploading…</p>
      } @else {
        <svg viewBox="0 0 24 24" class="mx-auto mb-3 h-6 w-6 fill-none stroke-ink-3 stroke-[1.5]"
             stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 16V4M8 8l4-4 4 4M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16"/>
        </svg>
        <p class="text-sm font-medium text-ink">Drop files here, or click to choose</p>
        <p class="mt-1 text-xs text-ink-3">
          Excel workbooks can be queried and PDFs can be quoted from. CSV, text and
          other formats are stored until their reader is built.
        </p>
      }
    </div>
  `,
})
export class UploadZoneComponent {
  @Input() busy = false;
  @Output() readonly chosen = new EventEmitter<File[]>();

  @ViewChild('picker') pickerRef?: ElementRef<HTMLInputElement>;

  readonly dragging = signal(false);

  get picker(): HTMLInputElement {
    return this.pickerRef!.nativeElement;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length) this.chosen.emit(files);
  }

  onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length) this.chosen.emit(files);
    input.value = '';   // so the same file can be chosen again after a refusal
  }
}
